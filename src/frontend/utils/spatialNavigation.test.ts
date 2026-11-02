// jest já entrega esses globais em runtime; o import serve só para os tipos
/* eslint-disable import/no-extraneous-dependencies */
import { describe, expect, it } from '@jest/globals';
import { findCandidateInDirection } from './spatialNavigation';

type FakeElement = HTMLElement & { label: string };

const createElement = (label: string, left: number, top: number, width = 200, height = 260): FakeElement =>
  ({
    label,
    getBoundingClientRect: () => ({
      left,
      top,
      right: left + width,
      bottom: top + height,
      width,
      height,
    }),
  }) as unknown as FakeElement;

// grade de 3 colunas x 2 linhas, como a lista de jogos
const tiles = {
  a1: createElement('a1', 0, 0),
  a2: createElement('a2', 220, 0),
  a3: createElement('a3', 440, 0),
  b1: createElement('b1', 0, 300),
  b2: createElement('b2', 220, 300),
  b3: createElement('b3', 440, 300),
};

const allTiles = Object.values(tiles);

const labelOf = (element: HTMLElement | null) => (element as FakeElement)?.label ?? null;

describe('findCandidateInDirection', () => {
  it('anda para o vizinho imediato na horizontal', () => {
    expect(labelOf(findCandidateInDirection(tiles.a1, 'right', allTiles))).toBe('a2');
    expect(labelOf(findCandidateInDirection(tiles.a3, 'left', allTiles))).toBe('a2');
  });

  it('desce e sobe mantendo a mesma coluna', () => {
    expect(labelOf(findCandidateInDirection(tiles.a2, 'down', allTiles))).toBe('b2');
    expect(labelOf(findCandidateInDirection(tiles.b3, 'up', allTiles))).toBe('a3');
  });

  it('não encontra candidato quando não há nada na direção', () => {
    expect(findCandidateInDirection(tiles.a1, 'up', allTiles)).toBeNull();
    expect(findCandidateInDirection(tiles.b3, 'right', allTiles)).toBeNull();
  });

  it('ignora o próprio elemento de origem', () => {
    expect(findCandidateInDirection(tiles.a1, 'right', [tiles.a1])).toBeNull();
  });
});
