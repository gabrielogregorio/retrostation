import { useEffect, useRef, useState } from 'react';
import { NavDirection } from '@/utils/spatialNavigation';

export type GamepadKind = 'playstation' | 'xbox' | 'generic';

export type GamepadAction =
  | { type: 'direction'; direction: NavDirection }
  | { type: 'confirm' }
  | { type: 'back' }
  | { type: 'options' }
  | { type: 'favorite' }
  | { type: 'tab-prev' }
  | { type: 'tab-next' }
  | { type: 'page-up' }
  | { type: 'page-down' }
  | { type: 'menu' };

// mapeamento padrão (standard gamepad) - vale para DualSense e para o controle do Xbox
const BUTTON_CROSS = 0;
const BUTTON_CIRCLE = 1;
const BUTTON_SQUARE = 2;
const BUTTON_TRIANGLE = 3;
const BUTTON_L1 = 4;
const BUTTON_R1 = 5;
const BUTTON_L2 = 6;
const BUTTON_R2 = 7;
const BUTTON_OPTIONS = 9;
const BUTTON_DPAD_UP = 12;
const BUTTON_DPAD_DOWN = 13;
const BUTTON_DPAD_LEFT = 14;
const BUTTON_DPAD_RIGHT = 15;

const BUTTON_ACTIONS: Record<number, GamepadAction> = {
  [BUTTON_CROSS]: { type: 'confirm' },
  [BUTTON_CIRCLE]: { type: 'back' },
  [BUTTON_SQUARE]: { type: 'favorite' },
  [BUTTON_TRIANGLE]: { type: 'options' },
  [BUTTON_L1]: { type: 'tab-prev' },
  [BUTTON_R1]: { type: 'tab-next' },
  [BUTTON_L2]: { type: 'page-up' },
  [BUTTON_R2]: { type: 'page-down' },
  [BUTTON_OPTIONS]: { type: 'menu' },
};

const DPAD_DIRECTIONS: Record<number, NavDirection> = {
  [BUTTON_DPAD_UP]: 'up',
  [BUTTON_DPAD_DOWN]: 'down',
  [BUTTON_DPAD_LEFT]: 'left',
  [BUTTON_DPAD_RIGHT]: 'right',
};

const AXIS_DEAD_ZONE = 0.55;
const REPEAT_FIRST_DELAY_IN_MS = 420;
// casado com a animação de rolagem (140ms): cada passo termina antes do próximo,
// então o foco não fica adiantado em relação à lista
const REPEAT_DELAY_IN_MS = 150;
const BUTTON_PRESSED_THRESHOLD = 0.6;
const RIGHT_STICK_SCROLL_DEAD_ZONE = 0.2;
const SCROLL_SPEED = 26;

export const detectGamepadKind = (id: string): GamepadKind => {
  const normalized = id.toLowerCase();

  if (/dualsense|dualshock|playstation|sony|054c|wireless controller/.test(normalized)) {
    return 'playstation';
  }

  if (/xbox|xinput|045e|microsoft/.test(normalized)) {
    return 'xbox';
  }

  return 'generic';
};

const readConnectedPads = (): Gamepad[] =>
  Array.from(navigator.getGamepads?.() ?? []).filter((pad): pad is Gamepad => Boolean(pad?.connected));

type Emit = (action: GamepadAction) => void;

/**
 * Guarda o estado dos botões entre os frames: diz quando um botão acabou de ser
 * pressionado e faz a direção repetir enquanto o jogador segura o analógico/direcional.
 */
const createRepeatTracker = () => {
  const pressed: Record<string, boolean> = {};
  const nextRepeatAt: Record<string, number> = {};

  return {
    reset() {
      Object.keys(pressed).forEach((key) => {
        pressed[key] = false;
      });
      Object.keys(nextRepeatAt).forEach((key) => {
        nextRepeatAt[key] = 0;
      });
    },
    justPressed(key: string, isPressed: boolean) {
      const wasPressed = pressed[key];
      pressed[key] = isPressed;
      return isPressed && !wasPressed;
    },
    shouldEmitDirection(key: string, isHeld: boolean, now: number) {
      if (!isHeld) {
        pressed[key] = false;
        return false;
      }

      if (!pressed[key]) {
        pressed[key] = true;
        nextRepeatAt[key] = now + REPEAT_FIRST_DELAY_IN_MS;
        return true;
      }

      if (now >= (nextRepeatAt[key] ?? 0)) {
        nextRepeatAt[key] = now + REPEAT_DELAY_IN_MS;
        return true;
      }

      return false;
    },
  };
};

type RepeatTracker = ReturnType<typeof createRepeatTracker>;

const isButtonPressed = (button?: GamepadButton) =>
  Boolean(button && (button.pressed || button.value > BUTTON_PRESSED_THRESHOLD));

const axisToDirection = (value: number, negative: NavDirection, positive: NavDirection): NavDirection | null => {
  if (Math.abs(value) <= AXIS_DEAD_ZONE) {
    return null;
  }

  return value > 0 ? positive : negative;
};

const emitDirection = (
  tracker: RepeatTracker,
  key: string,
  direction: NavDirection | null,
  now: number,
  emit: Emit,
) => {
  if (tracker.shouldEmitDirection(key, Boolean(direction), now) && direction) {
    emit({ type: 'direction', direction });
  }
};

const processButtons = (pad: Gamepad, tracker: RepeatTracker, emit: Emit) => {
  Object.entries(BUTTON_ACTIONS).forEach(([buttonIndex, action]) => {
    const isPressed = isButtonPressed(pad.buttons[Number(buttonIndex)]);

    if (tracker.justPressed(`${pad.index}:button:${buttonIndex}`, isPressed)) {
      emit(action);
    }
  });
};

const processDpad = (pad: Gamepad, tracker: RepeatTracker, now: number, emit: Emit) => {
  Object.entries(DPAD_DIRECTIONS).forEach(([buttonIndex, direction]) => {
    const isPressed = isButtonPressed(pad.buttons[Number(buttonIndex)]);
    emitDirection(tracker, `${pad.index}:dpad:${buttonIndex}`, isPressed ? direction : null, now, emit);
  });
};

const processAxes = (
  pad: Gamepad,
  tracker: RepeatTracker,
  now: number,
  emit: Emit,
  onScroll?: (deltaY: number) => void,
) => {
  const [axisX = 0, axisY = 0, , rightAxisY = 0] = pad.axes;

  emitDirection(tracker, `${pad.index}:axis:x`, axisToDirection(axisX, 'left', 'right'), now, emit);
  emitDirection(tracker, `${pad.index}:axis:y`, axisToDirection(axisY, 'up', 'down'), now, emit);

  if (Math.abs(rightAxisY) > RIGHT_STICK_SCROLL_DEAD_ZONE && onScroll) {
    onScroll(rightAxisY * SCROLL_SPEED);
  }
};

type Options = {
  onAction: (action: GamepadAction) => void;
  onScroll?: (deltaY: number) => void;
};

export type ConnectedGamepad = { kind: GamepadKind; id: string; index: number };

/**
 * Lê todos os controles conectados (PS5 e Xbox ao mesmo tempo, se for o caso)
 * e transforma botões/analógicos em ações de navegação.
 */
export const useGamepad = ({ onAction, onScroll }: Options) => {
  const [pads, setPads] = useState<ConnectedGamepad[]>([]);
  const onActionRef = useRef(onAction);
  const onScrollRef = useRef(onScroll);
  const trackerRef = useRef<RepeatTracker>(createRepeatTracker());

  useEffect(() => {
    onActionRef.current = onAction;
    onScrollRef.current = onScroll;
  }, [onAction, onScroll]);

  useEffect(() => {
    let frame = 0;

    const syncPads = () => {
      const connected = readConnectedPads();

      setPads((previous) => {
        const next = connected.map((pad) => ({ kind: detectGamepadKind(pad.id), id: pad.id, index: pad.index }));
        const isSame = previous.length === next.length && previous.every((pad, index) => pad.id === next[index]?.id);

        return isSame ? previous : next;
      });

      return connected;
    };

    const tick = () => {
      const now = performance.now();
      const tracker = trackerRef.current;

      // Com o emulador rodando por cima, a janela perde o foco: aqui o input do
      // controle é ignorado para não vazar para a interface atrás do jogo. O estado
      // é zerado para não registrar um clique fantasma quando o foco voltar.
      if (!document.hasFocus()) {
        tracker.reset();
        frame = requestAnimationFrame(tick);
        return;
      }
      const emit: Emit = (action) => onActionRef.current(action);

      syncPads().forEach((pad) => {
        processButtons(pad, tracker, emit);
        processDpad(pad, tracker, now, emit);
        processAxes(pad, tracker, now, emit, onScrollRef.current);
      });

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    window.addEventListener('gamepadconnected', syncPads);
    window.addEventListener('gamepaddisconnected', syncPads);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('gamepadconnected', syncPads);
      window.removeEventListener('gamepaddisconnected', syncPads);
    };
  }, []);

  return { pads };
};
