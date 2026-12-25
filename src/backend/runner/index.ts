import { spawn } from 'child_process';
import { getLocalRunNode, resolveRunnerExecutable } from '@/backend/utils';

/** What replaces each `$name` of a command, such as `gamePath`. */
export type RunnerVariablesType = Record<string, string>;

const OUTPUT_LIMIT_IN_CHARACTERS = 64 * 1024;

const COMMAND_PART = /(?:"(?:\\"|[^"])*"|'[^']*'|[^\s"'])+/g;
const QUOTED_OR_BARE = /"((?:\\"|[^"])*)"|'([^']*)'|([^\s"']+)/g;

/** Splits a command into its arguments. Quotes keep spaces together, and `\"` is a quote inside of them. */
export const splitCommand = (command: string): string[] =>
  (command.match(COMMAND_PART) ?? []).map((part) =>
    part.replace(
      QUOTED_OR_BARE,
      (_match, doubleQuoted?: string, singleQuoted?: string, bare?: string) =>
        doubleQuoted?.replace(/\\"/g, '"') ?? singleQuoted ?? bare ?? '',
    ),
  );

/**
 * The names of the games go in after the split, one argument each, and no shell reads them.
 * A game called `Buckeroo$! "Deluxe".nes` is only a name, never part of the command.
 */
export const buildRunnerArguments = (command: string, variables: RunnerVariablesType): string[] => {
  const valueByName = new Map(Object.entries(variables));

  return splitCommand(command).map((part) =>
    part.replace(/\$(\w+)/g, (match, name: string) => valueByName.get(name) ?? match),
  );
};

type RunnerResultType = {
  exitCode: number | null;
  output: string;
  /** set when the runner did not even start */
  startError?: Error;
};

export const startRunner = (command: string, variables: RunnerVariablesType): Promise<RunnerResultType> =>
  new Promise((resolve) => {
    let output = '';
    const keepOutput = (chunk: Buffer) => {
      output = `${output}${chunk}`.slice(-OUTPUT_LIMIT_IN_CHARACTERS);
    };
    const failToStart = (startError: Error) => resolve({ exitCode: null, output, startError });

    try {
      const [executable = '', ...runnerArguments] = buildRunnerArguments(command, variables);
      const runner = spawn(resolveRunnerExecutable(executable), runnerArguments, {
        cwd: getLocalRunNode(),
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      runner.stdout.on('data', keepOutput);
      runner.stderr.on('data', keepOutput);
      runner.on('error', failToStart);
      runner.on('close', (exitCode) => resolve({ exitCode, output }));
    } catch (error) {
      failToStart(error as Error);
    }
  });
