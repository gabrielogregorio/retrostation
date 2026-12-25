/* eslint-disable import/no-extraneous-dependencies */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { readFileUtil } from './readFile';
import { saveFile } from './saveFile';

const FILE = '../config/user.json';
const TEMPLATE = { favorites: [] as string[] };

describe('data files', () => {
  let library = '';
  let filePath = '';

  beforeEach(() => {
    library = fs.mkdtempSync(path.join(os.tmpdir(), 'retrostation-'));
    fs.mkdirSync(path.join(library, 'bin'));
    process.env.RETROSTATION_DATA_ANCHOR = path.join(library, 'bin');
    filePath = path.join(library, 'config', 'user.json');
  });

  afterEach(() => {
    delete process.env.RETROSTATION_DATA_ANCHOR;
    jest.restoreAllMocks();
    fs.rmSync(library, { recursive: true });
  });

  it('creates a missing file inside the library, not in the current folder', () => {
    expect(readFileUtil(FILE, TEMPLATE)).toEqual(TEMPLATE);
    expect(JSON.parse(fs.readFileSync(filePath, 'utf8'))).toEqual(TEMPLATE);
  });

  it('reads back what was saved and leaves no temporary file', () => {
    readFileUtil(FILE, TEMPLATE);
    saveFile(FILE, { favorites: ['sonic'] });

    expect(readFileUtil(FILE, TEMPLATE)).toEqual({ favorites: ['sonic'] });
    expect(fs.readdirSync(path.dirname(filePath))).toEqual(['user.json']);
  });

  it('keeps a damaged file aside and falls back to the template', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    readFileUtil(FILE, TEMPLATE);
    fs.writeFileSync(filePath, '{"favorites": ["son');

    expect(readFileUtil(FILE, TEMPLATE)).toEqual(TEMPLATE);
    expect(fs.readFileSync(`${filePath}.broken`, 'utf8')).toBe('{"favorites": ["son');
  });

  it('keeps the old file when the new one cannot be written', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    readFileUtil(FILE, TEMPLATE);
    fs.mkdirSync(`${filePath}.tmp`);
    saveFile(FILE, { favorites: ['sonic'] });

    expect(readFileUtil(FILE, TEMPLATE)).toEqual(TEMPLATE);
  });
});
