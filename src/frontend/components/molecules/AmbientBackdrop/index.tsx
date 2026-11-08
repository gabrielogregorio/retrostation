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

/**
 * Fixed Frutiger Aero scenery: blue sky, sun, light rays, the Vista swoosh, blue water and rising bubbles.
 * Only the bubbles move; the big layers stay still because a full-width animated layer is expensive
 * without a GPU.
 */
export const AmbientBackdrop = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    {/* sun */}
    <div
      className="absolute -right-[10vw] -top-[18vh] h-[70vh] w-[70vh] rounded-full"
      style={{
        background:
          'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,250,215,0.7) 18%, rgba(255,255,255,0) 62%)',
      }}
    />

    {/* light rays from the sun */}
    <div
      className="absolute -right-[20vw] -top-[40vh] h-[150vh] w-[150vh] opacity-60"
      style={{
        background:
          'repeating-conic-gradient(from 200deg at 50% 50%, rgba(255,255,255,0.22) 0deg 6deg, rgba(255,255,255,0) 6deg 18deg)',
        maskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
        WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
      }}
    />

    {/* the classic swoosh across the sky */}
    <svg className="absolute inset-x-0 top-[22vh] h-[45vh] w-full" viewBox="0 0 1440 400" preserveAspectRatio="none">
      <defs>
        <linearGradient id="aero-swoosh" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="aero-swoosh-green" x1="0" x2="1">
          <stop offset="0" stopColor="#bfeaff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#9fdcff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#bfeaff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 260 C 360 120, 760 340, 1440 110 L 1440 150 C 780 370, 380 170, 0 300 Z" fill="url(#aero-swoosh)" />
      <path
        d="M0 300 C 420 190, 820 360, 1440 170 L 1440 186 C 820 380, 420 214, 0 316 Z"
        fill="url(#aero-swoosh-green)"
      />
      <path d="M0 230 C 380 90, 720 300, 1440 80" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.5" />
    </svg>

    {/* blue water with glossy wave crests, where the bubbles come from */}
    <svg className="absolute inset-x-0 bottom-0 h-[34vh] w-full" viewBox="0 0 1440 340" preserveAspectRatio="none">
      <defs>
        <linearGradient id="aero-water-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0f7" />
          <stop offset="1" stopColor="#3b95dd" />
        </linearGradient>
        <linearGradient id="aero-water-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5db4ee" />
          <stop offset="0.55" stopColor="#1f7fd3" />
          <stop offset="1" stopColor="#0d58a8" />
        </linearGradient>
        <linearGradient id="aero-water-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 150 C 240 100, 480 190, 720 150 C 960 110, 1200 180, 1440 130 L1440 340 L0 340 Z"
        fill="url(#aero-water-back)"
        opacity="0.8"
      />
      <path
        d="M0 210 C 260 160, 520 250, 800 205 C 1060 165, 1260 230, 1440 195 L1440 340 L0 340 Z"
        fill="url(#aero-water-front)"
      />
      <path
        d="M0 210 C 260 160, 520 250, 800 205 C 1060 165, 1260 230, 1440 195 L1440 222 C 1260 256, 1060 192, 800 232 C 520 276, 260 186, 0 236 Z"
        fill="url(#aero-water-gloss)"
      />
      <path
        d="M0 150 C 240 100, 480 190, 720 150 C 960 110, 1200 180, 1440 130"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
    </svg>

    <BubbleLayer />

    {/* white haze behind the content, so the text never sits on the strong sky */}
    <div className="absolute inset-x-0 top-0 h-[40vh] bg-gradient-to-b from-white/25 to-transparent" />
  </div>
);
