/* eslint-disable import/no-extraneous-dependencies */
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import path from 'path';
import { resolveFromLibrary, resolveRunnerExecutable } from './index';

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

  it('gives the full path to a runner of the library', () => {
    expect(resolveRunnerExecutable('../content/runner.AppImage')).toBe(
      path.join(LIBRARY, 'content', 'runner.AppImage'),
    );
  });

  it('does not touch a system command', () => {
    expect(resolveRunnerExecutable('flatpak')).toBe('flatpak');
  });
});
