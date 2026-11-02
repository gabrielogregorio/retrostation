// Opens the packaged app, proves the screen rendered and measures what it costs in real use.
// Needs a build in out/bin and a display. On CI: xvfb-run -a npm run smoke
import { spawn } from 'node:child_process';
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const DEFAULT_MEMORY_LIMIT_MB = 500;
const DEFAULT_DEBUG_PORT = 9377;
const STARTUP_TIMEOUT_MS = 40_000;
const POLL_INTERVAL_MS = 500;
const USAGE_ROUNDS = 5;
const ROUND_PAUSE_MS = 400;
const IDLE_MEASURE_MS = 5_000;
const KILOBYTES_PER_MEGABYTE = 1024;
const CLOCK_TICKS_PER_SECOND = 100;
const PERCENT = 100;
const MILLISECONDS_PER_SECOND = 1000;
const STAT_UTIME_INDEX = 11;
const STAT_STIME_INDEX = 12;
const STAT_PARENT_INDEX = 1;
const EXPECTED_TITLE = 'RETROSTATION';
// Only these tabs: other buttons open folders in the file manager of the real desktop or start games.
const PLATFORM_TAB_SELECTOR = '.horizontal-hidden-scrollbar button';

const memoryLimitMb = Number(process.env.SMOKE_MEMORY_LIMIT_MB ?? DEFAULT_MEMORY_LIMIT_MB);
const debugPort = Number(process.env.SMOKE_DEBUG_PORT ?? DEFAULT_DEBUG_PORT);
const appFolder = path.resolve('out', 'bin');
const appFile = process.platform === 'win32' ? 'retrostation.exe' : 'retrostation';
const canMeasure = process.platform === 'linux';

type PageSession = {
  evaluate: (expression: string) => Promise<unknown>;
  exceptions: string[];
  close: () => void;
};

const readProcessStatFields = (processId: string): string[] => {
  const stat = readFileSync(`/proc/${processId}/stat`, 'utf8');

  return stat.slice(stat.lastIndexOf(')') + 2).split(' ');
};

const listProcessTree = (rootProcessId: number): string[] => {
  const childrenByParent = new Map<string, string[]>();

  for (const entry of readdirSync('/proc').filter((name) => /^\d+$/.test(name))) {
    try {
      const parentId = readProcessStatFields(entry)[STAT_PARENT_INDEX];
      childrenByParent.set(parentId, [...(childrenByParent.get(parentId) ?? []), entry]);
    } catch {
      // The process ended between the listing and the read.
    }
  }

  const tree = [String(rootProcessId)];

  for (const processId of tree) {
    tree.push(...(childrenByParent.get(processId) ?? []));
  }

  return tree;
};

// PSS instead of RSS: RSS counts the memory shared between Chromium processes once per process.
const measureMemoryMb = (rootProcessId: number): number => {
  let totalKilobytes = 0;

  for (const processId of listProcessTree(rootProcessId)) {
    try {
      const rollup = readFileSync(`/proc/${processId}/smaps_rollup`, 'utf8');
      totalKilobytes += Number(/^Pss:\s+(\d+) kB/m.exec(rollup)?.[1] ?? 0);
    } catch {
      // The process ended before the read.
    }
  }

  return totalKilobytes / KILOBYTES_PER_MEGABYTE;
};

const measureCpuTicks = (rootProcessId: number): number => {
  let totalTicks = 0;

  for (const processId of listProcessTree(rootProcessId)) {
    try {
      const fields = readProcessStatFields(processId);
      totalTicks += Number(fields[STAT_UTIME_INDEX]) + Number(fields[STAT_STIME_INDEX]);
    } catch {
      // The process ended before the read.
    }
  }

  return totalTicks;
};

const findPageSocketUrl = async (): Promise<string> => {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    try {
      const targets = (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()) as {
        type: string;
        webSocketDebuggerUrl: string;
      }[];
      const page = targets.find((target) => target.type === 'page');

      if (page) {
        return page.webSocketDebuggerUrl;
      }
    } catch {
      // The debug port is not open yet.
    }

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(`no page on debug port ${debugPort} after ${STARTUP_TIMEOUT_MS} ms`);
};

const openPageSession = async (socketUrl: string): Promise<PageSession> => {
  const socket = new WebSocket(socketUrl);
  const pendingReplies = new Map<number, (result: unknown) => void>();
  const exceptions: string[] = [];
  let nextMessageId = 0;

  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  socket.onmessage = (event) => {
    const message = JSON.parse(String(event.data));

    if (message.method === 'Runtime.exceptionThrown') {
      const { exceptionDetails } = message.params;
      exceptions.push(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }

    pendingReplies.get(message.id)?.(message.result);
  };

  const send = (method: string, params: object): Promise<unknown> => {
    nextMessageId += 1;
    const messageId = nextMessageId;

    return new Promise((resolve) => {
      pendingReplies.set(messageId, resolve);
      socket.send(JSON.stringify({ id: messageId, method, params }));
    });
  };

  await send('Runtime.enable', {});

  return {
    close: () => socket.close(),
    evaluate: async (expression) => {
      const reply = (await send('Runtime.evaluate', { expression, returnByValue: true })) as {
        result: { value: unknown };
      };

      return reply.result.value;
    },
    exceptions,
  };
};

const waitForTitle = async (page: PageSession): Promise<void> => {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const text = String(await page.evaluate('document.body.innerText'));

    if (text.includes(EXPECTED_TITLE)) {
      return;
    }

    if (page.exceptions.length > 0) {
      break;
    }

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(`"${EXPECTED_TITLE}" never reached the screen. Uncaught: ${page.exceptions.join(' | ') || 'none'}`);
};

const walkPlatformTabs = async (page: PageSession, rootProcessId: number): Promise<number> => {
  const countTabs = `document.querySelectorAll(${JSON.stringify(PLATFORM_TAB_SELECTOR)}).length`;
  const selectTabs = `document.querySelectorAll(${JSON.stringify(PLATFORM_TAB_SELECTOR)}).forEach((tab) => tab.click())`;
  let peakMemoryMb = 0;

  if (Number(await page.evaluate(countTabs)) === 0) {
    throw new Error('the launcher shows no platform tab');
  }

  for (let round = 0; round < USAGE_ROUNDS; round += 1) {
    await page.evaluate(selectTabs);
    await sleep(ROUND_PAUSE_MS);

    if (canMeasure) {
      peakMemoryMb = Math.max(peakMemoryMb, measureMemoryMb(rootProcessId));
    }
  }

  return peakMemoryMb;
};

const measureIdleCpuPercent = async (rootProcessId: number): Promise<number> => {
  const ticksBefore = measureCpuTicks(rootProcessId);
  await sleep(IDLE_MEASURE_MS);
  const ticksSpent = measureCpuTicks(rootProcessId) - ticksBefore;
  const secondsSpent = ticksSpent / CLOCK_TICKS_PER_SECOND;

  return (secondsSpent / (IDLE_MEASURE_MS / MILLISECONDS_PER_SECOND)) * PERCENT;
};

const report = (peakMemoryMb: number, idleCpuPercent: number): void => {
  const lines = [
    `Peak memory of the whole app (PSS): ${peakMemoryMb.toFixed(0)} MB (limit ${memoryLimitMb} MB)`,
    `Idle CPU, reported only: ${idleCpuPercent.toFixed(1)}% of one core`,
  ];

  console.log(lines.join('\n'));

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Smoke test\n\n- ${lines.join('\n- ')}\n`);
  }
};

const main = async (): Promise<void> => {
  const app = spawn(
    path.join(appFolder, appFile),
    ['--no-sandbox', '--disable-gpu', `--remote-debugging-port=${debugPort}`],
    // Without a session bus nothing the app does can reach the desktop, even under a virtual display.
    { cwd: appFolder, env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: 'disabled:' }, stdio: 'ignore' },
  );

  try {
    if (!app.pid) {
      throw new Error(`could not start ${appFile}: build it first with npm run build:workers and npm run package`);
    }

    const page = await openPageSession(await findPageSocketUrl());

    await waitForTitle(page);
    const peakMemoryMb = await walkPlatformTabs(page, app.pid);

    if (canMeasure) {
      report(peakMemoryMb, await measureIdleCpuPercent(app.pid));
    } else {
      console.warn('memory and CPU are only measured on Linux, because they come from /proc');
    }

    page.close();

    if (page.exceptions.length > 0) {
      throw new Error(`uncaught errors on the page: ${page.exceptions.join(' | ')}`);
    }

    if (peakMemoryMb > memoryLimitMb) {
      throw new Error(`memory went over the limit: ${peakMemoryMb.toFixed(0)} MB > ${memoryLimitMb} MB`);
    }

    console.log('smoke test passed');
  } finally {
    app.kill();
  }
};

main().catch((error: Error) => {
  console.error(`smoke test failed: ${error.message}`);
  process.exitCode = 1;
});
