import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { GamepadAction, GamepadKind, useGamepad } from '@/hooks/useGamepad';
import { focusFirstAvailable, moveFocus, NavDirection } from '@/utils/spatialNavigation';
import { handleNavigationSound } from '@/components/organisms/ButtonSound/sound';

export type InputMode = 'pointer' | 'keyboard' | 'gamepad';
export type InputActionType = GamepadAction['type'];

type ActionHandler = (action: GamepadAction) => boolean | void;

type ContextInputType = {
  inputMode: InputMode;
  gamepadKind: GamepadKind | null;
  connectedGamepads: { kind: GamepadKind; id: string; index: number }[];
  subscribe: (type: InputActionType, handler: ActionHandler) => () => void;
};

const ContextInput = createContext<ContextInputType>({
  inputMode: 'pointer',
  gamepadKind: null,
  connectedGamepads: [],
  subscribe: () => () => {},
});

const TEXT_INPUT_TAGS = ['INPUT', 'TEXTAREA'];

const isTypingTarget = (element: Element | null) =>
  Boolean(element && TEXT_INPUT_TAGS.includes(element.tagName)) ||
  Boolean((element as HTMLElement)?.isContentEditable);

const KEY_DIRECTIONS: Record<string, NavDirection> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

const SIMPLE_KEY_ACTIONS: Record<string, InputActionType> = {
  f: 'favorite',
  q: 'tab-prev',
  e: 'tab-next',
  o: 'options',
  '/': 'menu',
  pageup: 'page-up',
  pagedown: 'page-down',
};

/** Traduz a tecla pressionada na mesma ação que o controle geraria. */
const resolveKeyboardAction = (event: KeyboardEvent, isTyping: boolean): GamepadAction | null => {
  const { key } = event;
  const direction = KEY_DIRECTIONS[key] ?? KEY_DIRECTIONS[key.toLowerCase()];

  if (direction) {
    const isSideArrowWhileTyping = isTyping && (direction === 'left' || direction === 'right');
    const isLetterWhileTyping = isTyping && /^[wasd]$/i.test(key);

    return isSideArrowWhileTyping || isLetterWhileTyping ? null : { type: 'direction', direction };
  }

  if (key === 'Escape' || (key === 'Backspace' && !isTyping)) {
    return { type: 'back' };
  }

  if (key === 'Enter' && !isTyping) {
    return { type: 'confirm' };
  }

  if (isTyping) {
    return null;
  }

  const simpleAction = SIMPLE_KEY_ACTIONS[key.toLowerCase()];

  return simpleAction ? ({ type: simpleAction } as GamepadAction) : null;
};

const findScrollableAncestor = (element: HTMLElement | null): HTMLElement | null => {
  let current = element;

  while (current && current !== document.body) {
    const { overflowY } = window.getComputedStyle(current);
    if ((overflowY === 'auto' || overflowY === 'scroll') && current.scrollHeight > current.clientHeight) {
      return current;
    }
    current = current.parentElement;
  }

  return document.querySelector<HTMLElement>('[data-scroll-container="true"]');
};

export const ContextInputProvider = ({ children }: { children: ReactNode }) => {
  const [inputMode, setInputMode] = useState<InputMode>('pointer');
  const subscribersRef = useRef<Map<InputActionType, ActionHandler[]>>(new Map());

  const subscribe = useCallback((type: InputActionType, handler: ActionHandler) => {
    const handlers = subscribersRef.current.get(type) ?? [];
    subscribersRef.current.set(type, [...handlers, handler]);

    return () => {
      const current = subscribersRef.current.get(type) ?? [];
      subscribersRef.current.set(
        type,
        current.filter((item) => item !== handler),
      );
    };
  }, []);

  // o último inscrito (modal aberto, por exemplo) recebe a ação primeiro e pode consumi-la
  const emit = useCallback((action: GamepadAction) => {
    const handlers = subscribersRef.current.get(action.type) ?? [];

    return [...handlers].reverse().some((handler) => handler(action) === true);
  }, []);

  const scrollFocusedContainer = useCallback((deltaY: number) => {
    const container = findScrollableAncestor(document.activeElement as HTMLElement | null);
    container?.scrollBy({ top: deltaY });
  }, []);

  const handleAction = useCallback(
    (action: GamepadAction, mode: InputMode = 'gamepad') => {
      setInputMode(mode);

      if (emit(action)) {
        return;
      }

      if (action.type === 'direction') {
        const active = document.activeElement as HTMLElement | null;

        if (!active || active === document.body) {
          focusFirstAvailable();
          handleNavigationSound();
          return;
        }

        if (moveFocus(action.direction)) {
          handleNavigationSound();
        }
        return;
      }

      if (action.type === 'confirm') {
        const active = document.activeElement as HTMLElement | null;

        if (active && active !== document.body) {
          active.click();
          return;
        }

        focusFirstAvailable();
        return;
      }

      if (action.type === 'page-up' || action.type === 'page-down') {
        scrollFocusedContainer(action.type === 'page-up' ? -520 : 520);
      }
    },
    [emit, scrollFocusedContainer],
  );

  const { pads } = useGamepad({
    onAction: (action) => handleAction(action, 'gamepad'),
    onScroll: (deltaY) => {
      setInputMode('gamepad');
      scrollFocusedContainer(deltaY);
    },
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isTyping = isTypingTarget(document.activeElement);
      const action = resolveKeyboardAction(event, isTyping);

      if (!action) {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      const hasFocusedElement = Boolean(active && active !== document.body);

      // Enter em um elemento focado já dispara o clique nativo do navegador
      if (action.type === 'confirm' && hasFocusedElement) {
        setInputMode('keyboard');
        return;
      }

      event.preventDefault();
      handleAction(action, 'keyboard');
    };

    const handlePointer = () => setInputMode('pointer');

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousemove', handlePointer, { passive: true });
    window.addEventListener('mousedown', handlePointer, { passive: true });
    window.addEventListener('touchstart', handlePointer, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', handlePointer);
      window.removeEventListener('mousedown', handlePointer);
      window.removeEventListener('touchstart', handlePointer);
    };
  }, [handleAction]);

  useEffect(() => {
    document.body.dataset.inputMode = inputMode;
  }, [inputMode]);

  const value = useMemo(
    () => ({
      inputMode,
      gamepadKind: pads[0]?.kind ?? null,
      connectedGamepads: pads,
      subscribe,
    }),
    [inputMode, pads, subscribe],
  );

  return <ContextInput.Provider value={value}>{children}</ContextInput.Provider>;
};

export const useInputContext = () => useContext(ContextInput);

/** Assina uma ação de controle/teclado. Retorne `true` no handler para consumir a ação. */
export const useInputAction = (type: InputActionType, handler: ActionHandler, deps: unknown[] = []) => {
  const { subscribe } = useInputContext();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(
    () => subscribe(type, (action) => handlerRef.current(action)),
    [subscribe, type, ...deps],
  );
};
