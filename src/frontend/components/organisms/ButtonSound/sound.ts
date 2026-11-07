// Recorded sounds from Kenney's Interface Sounds pack, which is CC0. See static/sounds/LICENSE-kenney.txt.
import AcceptSound from '@/static/sounds/accept.wav';
import ClickSound from '@/static/sounds/click.wav';
import ErrorSound from '@/static/sounds/error.wav';
import HoverSound from '@/static/sounds/hover.wav';
import ModalCloseSound from '@/static/sounds/modal-close.wav';
import ModalOpenSound from '@/static/sounds/modal-open.wav';
import OpenSound from '@/static/sounds/open.wav';
import PopSound from '@/static/sounds/pop.wav';
import RunSound from '@/static/sounds/run.wav';
import SelectionSound from '@/static/sounds/selection.wav';
import StartupSound from '@/static/sounds/home-open.wav';
import TabSound from '@/static/sounds/tab.wav';
import ToggleSound from '@/static/sounds/toggle.wav';
import TypingSound from '@/static/sounds/search-typing.wav';

import { getAudioInstance } from './useAudio';

export type SoundName =
  | 'accept'
  | 'click'
  | 'error'
  | 'hover'
  | 'modalClose'
  | 'modalOpen'
  | 'open'
  | 'pop'
  | 'run'
  | 'selection'
  | 'startup'
  | 'tab'
  | 'toggle'
  | 'typing';

const SOUND_FILES: Record<SoundName, string> = {
  accept: AcceptSound,
  click: ClickSound,
  error: ErrorSound,
  hover: HoverSound,
  modalClose: ModalCloseSound,
  modalOpen: ModalOpenSound,
  open: OpenSound,
  pop: PopSound,
  run: RunSound,
  selection: SelectionSound,
  startup: StartupSound,
  tab: TabSound,
  toggle: ToggleSound,
  typing: TypingSound,
};

// The navigation tick plays on every step of the stick, so it stays quiet.
const SOUND_VOLUMES: Partial<Record<SoundName, number>> = {
  hover: 0.22,
  typing: 0.3,
  startup: 0.5,
  selection: 0.35,
};

// Sounds that repeat fast are throttled, so a held stick does not become a machine gun.
const SOUND_MIN_GAP_IN_MS: Partial<Record<SoundName, number>> = {
  hover: 60,
  typing: 45,
  tab: 80,
};

const MUTE_STORAGE_KEY = 'retrostation.sound.muted';

const readMuted = () => {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

let muted = readMuted();
const listeners = new Set<(isMuted: boolean) => void>();
const sources = new Map<SoundName, HTMLAudioElement>();
const lastPlayedAt = new Map<SoundName, number>();

const getSource = (name: SoundName) => {
  let source = sources.get(name);

  if (!source) {
    source = getAudioInstance(SOUND_FILES[name], SOUND_VOLUMES[name]);
    sources.set(name, source);
  }

  return source;
};

export const isSoundMuted = () => muted;

export const setSoundMuted = (isMuted: boolean) => {
  muted = isMuted;

  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, isMuted ? '1' : '0');
  } catch {
    // storage blocked: the choice lasts only for this session
  }

  listeners.forEach((listener) => listener(isMuted));
};

export const subscribeSoundMuted = (listener: (isMuted: boolean) => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const playSound = (name: SoundName) => {
  if (muted) {
    return;
  }

  const now = Date.now();
  const gap = SOUND_MIN_GAP_IN_MS[name] ?? 0;

  if (gap && now - (lastPlayedAt.get(name) ?? 0) < gap) {
    return;
  }

  lastPlayedAt.set(name, now);

  // a clone lets the same sound overlap itself instead of cutting the previous one
  const source = getSource(name);
  const instance = source.cloneNode() as HTMLAudioElement;
  instance.volume = source.volume;
  instance.play().catch(() => undefined);
};

/** Warms the audio elements up, so the first click does not wait for the file. */
export const preloadSounds = () => {
  (Object.keys(SOUND_FILES) as SoundName[]).forEach((name) => getSource(name));
};

export const handleClickSound = () => playSound('click');

export const handleKeyboardSound = () => playSound('typing');

export const handleNavigationSound = () => playSound('hover');
