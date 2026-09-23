import { useState } from 'react';
import { GlobalConfig } from './global/GlobalConfig';
import { Launcher } from './page/Launcher';

export const App = () => {
  const [, setIsLoaded] = useState(false);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-deep-900 text-white">
      <GlobalConfig />

      <Launcher isLoaded={() => setIsLoaded(true)} />
    </div>
  );
};
