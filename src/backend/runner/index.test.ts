/* eslint-disable import/no-extraneous-dependencies */
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import os from 'os';
import { buildRunnerArguments, splitCommand, startRunner } from './index';

const PRINT_ARGUMENTS = `"${process.execPath}" -e "console.log(JSON.stringify(process.argv.slice(1)))" --`;

describe('runner command', () => {
  beforeEach(() => {
    process.env.RETROSTATION_DATA_ANCHOR = os.tmpdir();
  });

  afterEach(() => {
    delete process.env.RETROSTATION_DATA_ANCHOR;
  });

  it('splits by spaces, except inside quotes', () => {
    expect(splitCommand('../run.exe  -L "my core.dll" \'one two\' --name="a b"')).toEqual([
      '../run.exe',
      '-L',
      'my core.dll',
      'one two',
      '--name=a b',
    ]);
  });

  it('keeps the backslashes of a Windows path', () => {
    expect(splitCommand('..\\content\\run.exe "C:\\my games\\a.iso"')).toEqual([
      '..\\content\\run.exe',
      'C:\\my games\\a.iso',
    ]);
  });

  it('builds the DOSBox-X command, with quotes inside quotes', () => {
    const command = 'flatpak run com.dosbox_x.DOSBox-X -c "mount D \\"$gameFolder\\"" -c "D:" -c dir';

    expect(buildRunnerArguments(command, { gameFolder: '../games/My Game' })).toEqual([
      'flatpak',
      'run',
      'com.dosbox_x.DOSBox-X',
      '-c',
      'mount D "../games/My Game"',
      '-c',
      'D:',
      '-c',
      'dir',
    ]);
  });

  it('leaves an unknown variable as it is', () => {
    expect(buildRunnerArguments('run $other', { gamePath: 'a' })).toEqual(['run', '$other']);
  });

  it.each([
    'Far Cry 5.iso',
    'Buckeroo$! (U) [!].nes',
    'Set $f100.a26',
    'a"; echo hacked; ".nes',
    '$(id) `id` $& $1.nes',
  ])('delivers %s to the runner as a single argument', async (gamePath) => {
    const { exitCode, output } = await startRunner(`${PRINT_ARGUMENTS} "$gamePath"`, { gamePath });

    expect(exitCode).toBe(0);
    expect(JSON.parse(output)).toEqual([gamePath]);
  });

  it('reports a runner that does not exist', async () => {
    const { startError } = await startRunner('./missing-runner "$gamePath"', { gamePath: 'a' });

    expect(startError?.message).toContain('ENOENT');
  });

  it('reports an empty command', async () => {
    expect((await startRunner('', {})).startError).toBeDefined();
  });
});
