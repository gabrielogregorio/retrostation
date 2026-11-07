import { useEffect, useMemo, useState } from 'react';
import { PlatformReturnOsVersionType } from '@/backend/getVBersion';
import { AmbientBackdrop } from '@/components/molecules/AmbientBackdrop';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { Games } from '@/page/Launcher/Games';
import { SearchComponent } from '@/page/Launcher/SearchComponent';
import { ControllerHints } from '@/components/organisms/ControllerStatus';

export const Launcher = ({ isLoaded }: { isLoaded: () => void }) => {
  const [myPlatform, setMyPlatform] = useState<PlatformReturnOsVersionType | null>(null);
  const { globalData } = useGlobalDataContext();

  useEffect(() => {
    const handleGetOs = () => {
      window.electron.getPlatformInfo().then((data: PlatformReturnOsVersionType) => setMyPlatform(data));
    };

    handleGetOs();
  }, []);

  // O filtro precisa ser por RUNNER, não por pasta: uma pasta com um runner de
  // Windows e outro de Linux passava inteira, e a tela do jogo acabava
  // oferecendo o executável do outro sistema, que nunca roda aqui.
  const runnersByFolderAvailableInThisPlatform = useMemo(() => {
    if (!myPlatform) {
      return [];
    }

    return globalData.runnersByFolder
      .map((runnerFolder) => ({
        ...runnerFolder,
        runners: runnerFolder.runners.filter((runner) => runner.platform === myPlatform.platform),
      }))
      .filter((runnerFolder) => runnerFolder.runners.length > 0);
  }, [myPlatform, globalData]);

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
        className="aero-scrollbar relative z-10 flex-1 overflow-y-auto px-8 pb-10 pt-2">
        <Games runnersByFolderAvailableInThisPlatform={runnersByFolderAvailableInThisPlatform} />
      </main>

      <ControllerHints />
    </div>
  );
};
