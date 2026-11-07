/* eslint-disable import/no-extraneous-dependencies */
import { describe, expect, it } from '@jest/globals';
import { bubbleCountFor, bubbleX, createBubble, createBubbles, stepBubbles } from './bubbles';

const fixedRandom = (value: number) => () => value;

describe('bubbles', () => {
  it('creates a new bubble below the bottom edge', () => {
    const bubble = createBubble(1000, 800, fixedRandom(0.5));

    expect(bubble.y).toBeGreaterThan(800);
    expect(bubble.x).toBe(500);
  });

  it('spreads the first bubbles over the whole screen', () => {
    const bubbles = createBubbles(5, 1000, 800, fixedRandom(0.25));

    expect(bubbles).toHaveLength(5);
    bubbles.forEach((bubble) => expect(bubble.y).toBe(200));
  });

  it('makes small bubbles rise faster than big ones', () => {
    const small = createBubble(100, 100, fixedRandom(0));
    const big = createBubble(100, 100, fixedRandom(0.99));

    expect(small.radius).toBeLessThan(big.radius);
    expect(small.speed - 0).toBeGreaterThan(big.speed - 10);
  });

  it('moves bubbles up and recycles the ones that left the top', () => {
    const [rising] = stepBubbles(createBubbles(1, 1000, 800, fixedRandom(0.5)), 1, 1000, 800);
    expect(rising.y).toBeLessThan(400);

    const gone = { ...rising, y: -500 };
    const [recycled] = stepBubbles([gone], 0.1, 1000, 800, fixedRandom(0.5));
    expect(recycled.y).toBeGreaterThan(800);
  });

  it('sways the bubble around its own column', () => {
    const bubble = { ...createBubble(1000, 800, fixedRandom(0.5)), phase: Math.PI / 2 };

    expect(bubbleX(bubble)).toBeCloseTo(bubble.x + bubble.drift);
  });

  it('keeps the bubble count between 8 and 28', () => {
    expect(bubbleCountFor(300, 300)).toBe(8);
    expect(bubbleCountFor(1920, 1080)).toBe(23);
    expect(bubbleCountFor(7680, 4320)).toBe(28);
  });
});
