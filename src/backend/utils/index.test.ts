/* eslint-disable import/no-extraneous-dependencies */
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import path from 'path';
import { resolveFromLibrary, resolveRunnerCommand } from './index';

const LIBRARY = path.resolve('/library');

describe('library paths', () => {
  beforeEach(() => {
    process.env.RETROSTATION_DATA_ANCHOR = path.join(LIBRARY, 'bin');
  });

  afterEach(() => {
    delete process.env.RETROSTATION_DATA_ANCHOR;
  });

  it('starts from the library, not from the current folder', () => {
    expect(resolveFromLibrary('../config/user.json')).toBe(path.join(LIBRARY, 'config', 'user.json'));
  });

  it('gives the full path to a runner of the library and keeps its arguments', () => {
    const runner = path.join(LIBRARY, 'content', 'runner.AppImage');

    expect(resolveRunnerCommand('../content/runner.AppImage "game.zip"')).toBe(`${runner} "game.zip"`);
  });

  it('does not touch a system command', () => {
    expect(resolveRunnerCommand('flatpak run com.dosbox_x.DOSBox-X')).toBe('flatpak run com.dosbox_x.DOSBox-X');
  });
});
