import { useEffect, useState } from 'react';
import { GlobalConfig } from './global/GlobalConfig';
import { Launcher } from './page/Launcher';
import { playSound, preloadSounds } from '@/components/organisms/ButtonSound/sound';

export const App = () => {
  const [, setIsLoaded] = useState(false);

  useEffect(() => {
    preloadSounds();
    playSound('startup');

    // decorative animations read this to stop while the emulator is on top
    const markFocus = () => {
      document.body.dataset.windowFocused = String(document.hasFocus());
    };

    markFocus();
    window.addEventListener('focus', markFocus);
    window.addEventListener('blur', markFocus);

    return () => {
      window.removeEventListener('focus', markFocus);
      window.removeEventListener('blur', markFocus);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden text-[color:var(--aero-ink)]">
      <GlobalConfig />

      <Launcher isLoaded={() => setIsLoaded(true)} />
    </div>
  );
};
