import { useEffect, useState } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';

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
        setScrapperResult(() => ({
          errorOnScrapping: false,
          scrapperFinished: true,
          inScrapping: false,
        }));

        return;
      }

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
      title='Atualizar biblioteca'
      onClick={() => handleRunScrapper()}
      className="group flex size-[46px] items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/70 hover:bg-white/[0.14] hover:text-white focus:scale-105 focus:border-white/70 focus:bg-white/[0.18] focus:text-white focus:shadow-focus">
      <Icon.Refresh
        className={`transition-all text-size5 ${scrapperResult.inScrapping ? 'animate-spin' : ''}`}
      />
    </ButtonWithSound>

  );
};
