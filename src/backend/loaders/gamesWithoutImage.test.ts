/* eslint-disable import/no-extraneous-dependencies */
import { describe, expect, it } from '@jest/globals';
import { listGamesWithoutImage } from './gamesWithoutImage';

describe('list of games without image', () => {
  it('groups by folder, in order, and leaves out the games that have an image', () => {
    const list = listGamesWithoutImage([
      { name: 'Zelda', folder: 'SNES' },
      { name: 'Sonic', folder: 'MD' },
      { name: 'Mario', folder: 'SNES' },
      { name: 'Tetris', folder: 'GB', image: 'GB/tetris.webp' },
    ]);

    expect(list).toBe('Games sem imagem: 3\n\n[MD] 1\nSonic\n\n[SNES] 2\nMario\nZelda\n');
  });

  it('says zero when every game has an image', () => {
    expect(listGamesWithoutImage([])).toBe('Games sem imagem: 0\n');
  });
});
