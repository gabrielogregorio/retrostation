export type Bubble = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
};

export type Random = () => number;

const MIN_RADIUS = 6;
const MAX_RADIUS = 34;

/** One bubble somewhere along the bottom, or anywhere on screen for the first frame. */
export const createBubble = (width: number, height: number, random: Random, anywhere = false): Bubble => {
  const radius = MIN_RADIUS + random() ** 2 * (MAX_RADIUS - MIN_RADIUS);

  return {
    x: random() * width,
    y: anywhere ? random() * height : height + radius + random() * 80,
    radius,
    // small bubbles rise faster, like the real ones
    speed: 18 + (1 - radius / MAX_RADIUS) * 26 + random() * 10,
    drift: 6 + random() * 14,
    phase: random() * Math.PI * 2,
    alpha: 0.45 + random() * 0.45,
  };
};

export const createBubbles = (count: number, width: number, height: number, random: Random = Math.random) =>
  Array.from({ length: count }, () => createBubble(width, height, random, true));

/** Moves every bubble up; the ones that leave the top come back from the bottom. */
export const stepBubbles = (
  bubbles: Bubble[],
  elapsedSeconds: number,
  width: number,
  height: number,
  random: Random = Math.random,
) =>
  bubbles.map((bubble) => {
    const y = bubble.y - bubble.speed * elapsedSeconds;

    if (y < -bubble.radius * 2) {
      return createBubble(width, height, random);
    }

    return { ...bubble, y, phase: bubble.phase + elapsedSeconds * 0.9 };
  });

export const bubbleX = (bubble: Bubble) => bubble.x + Math.sin(bubble.phase) * bubble.drift;

/** How many bubbles fit the screen without crowding it. */
export const bubbleCountFor = (width: number, height: number) =>
  Math.max(8, Math.min(28, Math.round((width * height) / 90000)));
