/* eslint-disable import/no-extraneous-dependencies */
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import http from 'http';
import { startStaticFilesServer } from './index';

const openServers: http.Server[] = [];

const startServer = (port: number): Promise<number> => {
  const originalListen = http.Server.prototype.listen;

  jest.spyOn(http.Server.prototype, 'listen').mockImplementation(function listen(
    this: http.Server,
    ...args: unknown[]
  ) {
    openServers.push(this);

    return originalListen.apply(this, args);
  } as typeof originalListen);

  return new Promise((resolve) => {
    startStaticFilesServer({ port, serverIsStarted: resolve });
  });
};

const closeServer = (server: http.Server): Promise<void> =>
  new Promise((resolve) => {
    server.close(() => resolve());
  });

describe('startStaticFilesServer', () => {
  afterEach(async () => {
    jest.restoreAllMocks();
    await Promise.all(openServers.splice(0).map((server) => closeServer(server)));
  });

  it('listens only on this computer', async () => {
    const port = await startServer(0);

    expect(openServers[0].address()).toMatchObject({ address: '127.0.0.1', port });
  });

  it('moves to a free port when the wanted one is busy', async () => {
    const busyPort = await startServer(0);
    jest.restoreAllMocks();
    const port = await startServer(busyPort);

    expect(port).not.toBe(busyPort);
    expect(openServers[2].address()).toMatchObject({ address: '127.0.0.1', port });
  });
});
