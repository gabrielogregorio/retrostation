import { GamepadKind } from '@/hooks/useGamepad';
import { tailwindMerge } from '@/libs/tailwindMerge';

export type GlyphName =
  | 'confirm'
  | 'back'
  | 'favorite'
  | 'options'
  | 'shoulder-left'
  | 'shoulder-right'
  | 'dpad'
  | 'menu';

const XBOX_LABELS: Record<GlyphName, string> = {
  confirm: 'A',
  back: 'B',
  favorite: 'X',
  options: 'Y',
  'shoulder-left': 'LB',
  'shoulder-right': 'RB',
  dpad: '✥',
  menu: '☰',
};

const KEYBOARD_LABELS: Record<GlyphName, string> = {
  confirm: 'Enter',
  back: 'Esc',
  favorite: 'F',
  options: 'O',
  'shoulder-left': 'Q',
  'shoulder-right': 'E',
  dpad: '↑↓←→',
  menu: '/',
};

const PlayStationShape = ({ name }: { name: GlyphName }) => {
  if (name === 'shoulder-left' || name === 'shoulder-right') {
    return <span className="text-[11px] tracking-wide">{name === 'shoulder-left' ? 'L1' : 'R1'}</span>;
  }

  if (name === 'dpad') {
    return <span className="text-[13px] leading-none">✥</span>;
  }

  if (name === 'menu') {
    return <span className="text-[13px] leading-none">☰</span>;
  }

  return (
    <svg viewBox="0 0 24 24" className="size-[13px]" fill="none" stroke="currentColor" strokeWidth="2.4">
      {name === 'confirm' ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : undefined}
      {name === 'back' ? <circle cx="12" cy="12" r="7" /> : undefined}
      {name === 'favorite' ? <rect x="5.5" y="5.5" width="13" height="13" rx="1.5" /> : undefined}
      {name === 'options' ? <path d="M12 5l7.5 13.5H4.5L12 5z" strokeLinejoin="round" /> : undefined}
    </svg>
  );
};

type Props = {
  name: GlyphName;
  kind: GamepadKind | null;
  className?: string;
};

/**
 * Mostra o glifo certo para o que estiver conectado:
 * ✕/◯/□/△ no controle do PS5, A/B/X/Y no do Xbox e teclas quando não há controle.
 */
export const ControllerGlyph = ({ name, kind, className = '' }: Props) => {
  const isCompactLabel = kind !== 'playstation' || name === 'shoulder-left' || name === 'shoulder-right';

  return (
    <span
      className={tailwindMerge(
        'flex items-center justify-center rounded-full border border-white/40 bg-white/10 text-white min-w-[24px] h-[24px] px-[6px] font-semibold',
        isCompactLabel ? 'text-[11px]' : '',
        className,
      )}>
      {kind === 'playstation' ? (
        <PlayStationShape name={name} />
      ) : (
        <span className="leading-none">{kind ? XBOX_LABELS[name] : KEYBOARD_LABELS[name]}</span>
      )}
    </span>
  );
};
