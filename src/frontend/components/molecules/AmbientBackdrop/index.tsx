import { useEffect, useRef } from 'react';
import { bubbleCountFor, bubbleX, createBubbles, stepBubbles } from './bubbles';

const FRAME_INTERVAL_IN_MS = 1000 / 24;
const SPRITE_SIZE = 128;

/** Paints one glass bubble once; every frame only copies it, scaled. */
const createBubbleSprite = () => {
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const context = canvas.getContext('2d');

  if (!context) {
    return canvas;
  }

  const center = SPRITE_SIZE / 2;
  const radius = center - 2;

  const body = context.createRadialGradient(center, center, radius * 0.55, center, center, radius);
  body.addColorStop(0, 'rgba(255,255,255,0.04)');
  body.addColorStop(0.8, 'rgba(190,230,255,0.28)');
  body.addColorStop(1, 'rgba(255,255,255,0.85)');
  context.fillStyle = body;
  context.beginPath();
  context.arc(center, center, radius, 0, Math.PI * 2);
  context.fill();

  const shine = context.createRadialGradient(center * 0.68, center * 0.6, 0, center * 0.68, center * 0.6, radius * 0.5);
  shine.addColorStop(0, 'rgba(255,255,255,0.95)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = shine;
  context.beginPath();
  context.ellipse(center * 0.7, center * 0.62, radius * 0.42, radius * 0.28, -0.6, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = 'rgba(255,255,255,0.7)';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(center, center, radius * 0.78, Math.PI * 0.15, Math.PI * 0.45);
  context.stroke();

  return canvas;
};

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const BubbleLayer = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');

    if (!canvas || !context) {
      return undefined;
    }

    const sprite = createBubbleSprite();
    let width = 0;
    let height = 0;
    let bubbles = createBubbles(0, 0, 0);
    let frame = 0;
    let lastTime = 0;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      bubbles.forEach((bubble) => {
        const size = bubble.radius * 2;
        context.globalAlpha = bubble.alpha;
        context.drawImage(sprite, bubbleX(bubble) - bubble.radius, bubble.y - bubble.radius, size, size);
      });
      context.globalAlpha = 1;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      bubbles = createBubbles(bubbleCountFor(width, height), width, height);
      draw();
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);

      // emulator on top or window minimized: no frame at all, so the game gets the CPU
      if (document.hidden || !document.hasFocus()) {
        lastTime = time;
        return;
      }

      if (time - lastTime < FRAME_INTERVAL_IN_MS) {
        return;
      }

      const elapsed = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;
      bubbles = stepBubbles(bubbles, elapsed, width, height);
      draw();
    };

    resize();
    window.addEventListener('resize', resize);

    if (!prefersReducedMotion()) {
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
};

const CLOUDS = [
  { left: '6%', top: '9%', width: 340, height: 90, opacity: 0.85 },
  { left: '34%', top: '4%', width: 260, height: 70, opacity: 0.7 },
  { left: '58%', top: '15%', width: 420, height: 110, opacity: 0.8 },
  { left: '82%', top: '6%', width: 240, height: 64, opacity: 0.65 },
  { left: '18%', top: '30%', width: 300, height: 76, opacity: 0.55 },
  { left: '70%', top: '36%', width: 280, height: 70, opacity: 0.5 },
];

/**
 * Fixed scenery in the spirit of the XP Bliss wallpaper: blue sky, soft clouds, green hills, and a few bubbles
 * as the Frutiger Aero touch. Only the bubbles move; the big layers stay still because a full-width animated
 * layer is expensive without a GPU.
 */
export const AmbientBackdrop = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    {/* soft clouds, each a few blurred white ellipses */}
    {CLOUDS.map((cloud) => (
      <div
        key={`${cloud.left}-${cloud.top}`}
        className="absolute"
        style={{ left: cloud.left, top: cloud.top, width: cloud.width, height: cloud.height, opacity: cloud.opacity }}>
        <div
          className="absolute inset-0 rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 60%, #ffffff 0%, rgba(255,255,255,0.75) 40%, rgba(255,255,255,0) 70%)',
          }}
        />
        <div
          className="absolute left-[18%] top-[-30%] h-[90%] w-[40%] rounded-[50%]"
          style={{
            background: 'radial-gradient(ellipse, #ffffff 0%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0) 70%)',
          }}
        />
        <div
          className="absolute left-[46%] top-[-15%] h-[80%] w-[34%] rounded-[50%]"
          style={{
            background: 'radial-gradient(ellipse, #ffffff 0%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0) 70%)',
          }}
        />
      </div>
    ))}

    {/* grass hills with gloss on top */}
    <svg className="absolute inset-x-0 bottom-0 h-[30vh] w-full" viewBox="0 0 1440 300" preserveAspectRatio="none">
      <defs>
        <linearGradient id="aero-hill-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd65a" />
          <stop offset="1" stopColor="#5cb835" />
        </linearGradient>
        <linearGradient id="aero-hill-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6cc63a" />
          <stop offset="0.5" stopColor="#4fae27" />
          <stop offset="1" stopColor="#2f8a1a" />
        </linearGradient>
      </defs>
      <path
        d="M0 150 C 260 70, 520 110, 760 130 C 1000 150, 1220 60, 1440 100 L1440 300 L0 300 Z"
        fill="url(#aero-hill-back)"
        opacity="0.85"
      />
      <path
        d="M0 210 C 300 140, 640 230, 980 180 C 1180 150, 1320 170, 1440 160 L1440 300 L0 300 Z"
        fill="url(#aero-hill-front)"
      />
    </svg>

    <div className="absolute inset-0 opacity-60">
      <BubbleLayer />
    </div>
  </div>
);
