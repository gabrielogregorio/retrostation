import type { GamepadKind } from '@/hooks/useGamepad';

export const controllerName = (kind: GamepadKind) => {
  if (kind === 'xbox') {
    return 'Controle Xbox';
  }

  if (kind === 'playstation') {
    return 'Controle PlayStation';
  }

  return 'Controle';
};
