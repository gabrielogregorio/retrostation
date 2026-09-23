import KeyBoardSound from '@/static/keyboard.mp3';
import ClickSound from '@/static/clicksound.mp3';
import HoverSound from '@/static/hoverSound.mp3';

import { getAudioInstance } from './useAudio';

const clickSound = getAudioInstance(ClickSound);
const keyboarSound = getAudioInstance(KeyBoardSound);

export const handleClickSound = () => {
  if (!clickSound) {
    return;
  }
  if (!clickSound.paused) {
    clickSound.currentTime = 0;
  }
  clickSound.play().catch((err) => console.error('Erro ao tocar áudio:', err));
};

let lastKeyboardTime = 0;
export const handleKeyboardSound = () => {
  if (!keyboarSound) {
    return;
  }

  // para evitar hovers excessivos
  const now = Date.now();
  if (now - lastKeyboardTime < 50) return;
  lastKeyboardTime = now;

  // para manter o ultimo hover
  const soundInstance = keyboarSound.cloneNode() as HTMLAudioElement;
  soundInstance.volume = keyboarSound.volume;

  if (!soundInstance.paused) {
    soundInstance.currentTime = 0;
  }
  soundInstance.play().catch((err) => console.error('Erro ao tocar áudio:', err));
};

const navigationSound = getAudioInstance(HoverSound, 0.25);

let lastNavigationTime = 0;
export const handleNavigationSound = () => {
  if (!navigationSound) {
    return;
  }

  // evita "metralhadora" de som quando o analógico repete muito rápido
  const now = Date.now();
  if (now - lastNavigationTime < 60) return;
  lastNavigationTime = now;

  const soundInstance = navigationSound.cloneNode() as HTMLAudioElement;
  soundInstance.volume = navigationSound.volume;
  soundInstance.play().catch(() => undefined);
};
