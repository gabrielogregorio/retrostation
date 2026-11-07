import { useEffect, useState } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { playSound } from '@/components/organisms/ButtonSound/sound';

const runScrapperAsync = async () => {
  console.log('FRONTEND: CALL SCRAPPER ');

  return new Promise((resolve) => {
    const value = window.electron.runScrapper();
    resolve(value);
  });
};

export const SyncFiles = () => {
  const [scrapperResult, setScrapperResult] = useState({
    inScrapping: false,
    scrapperFinished: false,
    errorOnScrapping: false,
  });

  const handleRunScrapper = () => {
    setScrapperResult(() => ({
      errorOnScrapping: false,
      scrapperFinished: false,
      inScrapping: true,
    }));

    runScrapperAsync()
      .then((res) => res)
      .catch();
  };

  useEffect(() => {
    const unsubscribe = window.electron.whenRunScrapperRespond((result) => {
      if (result.success) {
        playSound('accept');
        setScrapperResult(() => ({
          errorOnScrapping: false,
          scrapperFinished: true,
          inScrapping: false,
        }));

        return;
      }

      playSound('error');
      setScrapperResult(() => ({
        errorOnScrapping: true,
        scrapperFinished: true,
        inScrapping: false,
      }));
    });

    return () => unsubscribe();
  }, []);

  return (
    <ButtonWithSound
      type="button"
      title="Atualizar biblioteca"
      onClick={() => handleRunScrapper()}
      className={`aero-orb aero-focus size-[48px] ${scrapperResult.inScrapping ? 'aero-orb-on' : ''}`}>
      <Icon.Refresh className={`transition-all text-size5 ${scrapperResult.inScrapping ? 'animate-spin' : ''}`} />
    </ButtonWithSound>
  );
};
