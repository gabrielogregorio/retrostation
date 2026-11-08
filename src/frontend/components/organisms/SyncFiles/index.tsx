import { useEffect, useState } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { playSound } from '@/components/organisms/ButtonSound/sound';
import { tailwindMerge } from '@/libs/tailwindMerge';

const runScrapperAsync = async () => {
  console.log('FRONTEND: CALL SCRAPPER ');

  return new Promise((resolve) => {
    const value = window.electron.runScrapper();
    resolve(value);
  });
};

type Props = {
  className?: string;
  /** text under the icon; without it the button is icon only */
  label?: string;
};

export const SyncFiles = ({ className = 'aero-orb aero-focus size-[48px]', label = '' }: Props) => {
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
      className={tailwindMerge(className, scrapperResult.inScrapping ? 'aero-gel-blue aero-orb-on' : '')}>
      <Icon.Refresh
        className={`transition-all ${label ? 'text-[32px]' : 'text-size5'} ${scrapperResult.inScrapping ? 'animate-spin' : ''}`}
      />
      {label ? (
        <span className="font-semibold">{scrapperResult.inScrapping ? 'Atualizando...' : label}</span>
      ) : undefined}
    </ButtonWithSound>
  );
};
