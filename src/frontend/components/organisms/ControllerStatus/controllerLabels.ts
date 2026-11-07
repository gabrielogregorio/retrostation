import type { GamepadKind } from '@/hooks/useGamepad';

export type HintTone = 'a' | 'b' | 'x' | 'y' | 'neutral';

export type Hint = { key: string; tone: HintTone; label: string };

export type HintSource = GamepadKind | 'keyboard';

const ACTION_LABELS = {
  confirm: 'Selecionar',
  back: 'Voltar',
  favorite: 'Favoritos',
  options: 'Opções',
  tabs: 'Plataformas',
  menu: 'Buscar',
};

// The standard gamepad layout puts the same action on the same spot of every controller,
// so only the printed name of the button changes.
const BUTTON_NAMES: Record<
  HintSource,
  { confirm: string; back: string; favorite: string; options: string; tabs: string; menu: string }
> = {
  xbox: { confirm: 'A', back: 'B', favorite: 'X', options: 'Y', tabs: 'LB RB', menu: '☰' },
  playstation: { confirm: '✕', back: '◯', favorite: '□', options: '△', tabs: 'L1 R1', menu: 'Options' },
  generic: { confirm: '1', back: '2', favorite: '3', options: '4', tabs: 'L R', menu: 'Start' },
  keyboard: { confirm: 'Enter', back: 'Esc', favorite: 'F', options: 'O', tabs: 'Q E', menu: '/' },
};

// Colors follow the Xbox buttons, which are the ones painted on the controller.
const TONES: Record<HintSource, { confirm: HintTone; back: HintTone; favorite: HintTone; options: HintTone }> = {
  xbox: { confirm: 'a', back: 'b', favorite: 'x', options: 'y' },
  playstation: { confirm: 'x', back: 'b', favorite: 'neutral', options: 'a' },
  generic: { confirm: 'neutral', back: 'neutral', favorite: 'neutral', options: 'neutral' },
  keyboard: { confirm: 'neutral', back: 'neutral', favorite: 'neutral', options: 'neutral' },
};

export const hintsFor = (source: HintSource): Hint[] => {
  const names = BUTTON_NAMES[source];
  const tones = TONES[source];

  return [
    { key: names.confirm, tone: tones.confirm, label: ACTION_LABELS.confirm },
    { key: names.back, tone: tones.back, label: ACTION_LABELS.back },
    { key: names.favorite, tone: tones.favorite, label: ACTION_LABELS.favorite },
    { key: names.options, tone: tones.options, label: ACTION_LABELS.options },
    { key: names.tabs, tone: 'neutral', label: ACTION_LABELS.tabs },
    { key: names.menu, tone: 'neutral', label: ACTION_LABELS.menu },
  ];
};

export const controllerName = (kind: GamepadKind) => {
  if (kind === 'xbox') {
    return 'Controle Xbox';
  }

  if (kind === 'playstation') {
    return 'Controle PlayStation';
  }

  return 'Controle';
};
