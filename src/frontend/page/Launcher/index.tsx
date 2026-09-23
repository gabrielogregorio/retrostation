import { useEffect, useMemo, useState } from 'react';
import { PlatformReturnOsVersionType } from '@/backend/getVBersion';
import { AmbientBackdrop } from '@/components/molecules/AmbientBackdrop';
import { HintBar } from '@/components/molecules/HintBar';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { Games } from '@/page/Launcher/Games';
import { SearchComponent } from '@/page/Launcher/SearchComponent';

export const Launcher = ({ isLoaded }: { isLoaded: () => void }) => {
  const [myPlatform, setMyPlatform] = useState<PlatformReturnOsVersionType | null>(null);
  const { globalData } = useGlobalDataContext();

  useEffect(() => {
    const handleGetOs = () => {
      window.electron.getPlatformInfo().then((data: PlatformReturnOsVersionType) => setMyPlatform(data));
    };

    handleGetOs();
  }, []);

  const runnersByFolderAvailableInThisPlatform = useMemo(
    () =>
      globalData.runnersByFolder.filter(
        (runnerFolder) => myPlatform && runnerFolder.runners.find((runner) => runner.platform === myPlatform.platform),
      ),
    [myPlatform, globalData],
  );

  const gamesByPlatform = useMemo(() => {
    if (!myPlatform?.platform || runnersByFolderAvailableInThisPlatform.length === 0) {
      return [];
    }

    isLoaded();

    return globalData.games.filter((game) =>
      runnersByFolderAvailableInThisPlatform.find((runnerByFolder) => game.folder === runnerByFolder.folder),
    );
  }, [runnersByFolderAvailableInThisPlatform, myPlatform]);

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden">
      <AmbientBackdrop />

      <div className="relative z-30">
        <SearchComponent gamesByPlatform={gamesByPlatform} />
      </div>

      <main
        data-scroll-container="true"
        className="vertical-scrollbar relative z-10 flex-1 overflow-y-auto px-8 pb-10 pt-2">
        <Games runnersByFolderAvailableInThisPlatform={runnersByFolderAvailableInThisPlatform} />
      </main>

      <HintBar
        hints={[
          { glyph: 'dpad', label: 'Navegar' },
          { glyph: 'confirm', label: 'Selecionar' },
          { glyph: 'favorite', label: 'Favoritos' },
          { glyph: 'options', label: 'Opções' },
          { glyph: 'menu', label: 'Buscar' },
          { glyph: 'shoulder-left', label: 'Sistema' },
          { glyph: 'shoulder-right', label: 'Sistema' },
        ]}
      />
    </div>
  );
};
