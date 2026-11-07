import { useCallback, useEffect, useMemo, useRef } from 'react';
import { playSound } from '@/components/organisms/ButtonSound/sound';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useFiltersContext } from '@/global/contexts/ContextFiltersProvider';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { useInputAction } from '@/global/contexts/ContextInputProvider';
import { tailwindMerge } from '@/libs/tailwindMerge';
import { PATH_API_PLATFORMS_ASSETS_FOLDER } from '@/config/index';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';
import { PlatformsType } from '@/types/all';

const IconArrow = ({ className = '' }: { className?: string }) => (
  <svg
    className={tailwindMerge(className)}
    stroke="currentColor"
    fill="currentColor"
    strokeWidth="0"
    viewBox="0 0 512 512"
    height="1em"
    width="1em"
    xmlns="http://www.w3.org/2000/svg">
    <path d="M217.9 256L345 129c9.4-9.4 9.4-24.6 0-33.9-9.4-9.4-24.6-9.3-34 0L167 239c-9.1 9.1-9.3 23.7-.7 33.1L310.9 417c4.7 4.7 10.9 7 17 7s12.3-2.3 17-7c9.4-9.4 9.4-24.6 0-33.9L217.9 256z" />
  </svg>
);

const IconAllPlatforms = () => (
  <svg viewBox="0 0 24 24" className="size-6 text-[#1a63cf]" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
  </svg>
);

const TILE_BASE_CLASS = 'aero-gel aero-focus group shrink-0 select-none py-[7px] pl-[10px] pr-5 focus:scale-[1.06]';

export const PlataformList = () => {
  const { filters, setFilters } = useFiltersContext();
  const { globalData } = useGlobalDataContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  const scrollLeft = () => scrollRef.current?.scrollBy({ left: -520, behavior: 'smooth' });
  const scrollRight = () => scrollRef.current?.scrollBy({ left: 520, behavior: 'smooth' });

  // sem resetPagination aqui: a memória de cada aba devolve a página certa
  const selectPlatform = useCallback(
    (platform: PlatformsType | null) => {
      playSound('tab');
      setFilters((prev) => ({ ...prev, platform }));
    },
    [setFilters],
  );

  // "TODOS" na primeira posição, igual a uma aba fixa
  const orderedPlatforms = useMemo<(PlatformsType | null)[]>(
    () => [null, ...globalData.platforms],
    [globalData.platforms],
  );

  const currentIndex = useMemo(
    () =>
      orderedPlatforms.findIndex((platform) =>
        platform === null ? filters.platform === null : platform.folder === filters.platform?.folder,
      ),
    [orderedPlatforms, filters.platform],
  );

  // L1 / R1 no controle (Q e E no teclado) trocam de plataforma sem sair da lista
  const stepPlatform = useCallback(
    (step: number) => {
      if (orderedPlatforms.length <= 1) {
        return true;
      }

      const safeIndex = currentIndex === -1 ? 0 : currentIndex;
      const nextIndex = (safeIndex + step + orderedPlatforms.length) % orderedPlatforms.length;
      selectPlatform(orderedPlatforms[nextIndex]);
      return true;
    },
    [orderedPlatforms, currentIndex, selectPlatform],
  );

  useInputAction('tab-prev', () => stepPlatform(-1), [stepPlatform]);
  useInputAction('tab-next', () => stepPlatform(1), [stepPlatform]);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [currentIndex]);

  return (
    <div className="relative flex items-center" key="parts">
      <ButtonWithSound
        onClick={scrollLeft}
        aria-label="rolar plataformas para a esquerda"
        className="aero-orb aero-focus absolute left-1 z-20 size-[40px]">
        <IconArrow className="text-size4" />
      </ButtonWithSound>

      <div
        ref={scrollRef}
        className="horizontal-hidden-scrollbar flex w-full items-center gap-3 overflow-x-auto px-[60px] py-3">
        {orderedPlatforms.map((platform) => {
          const isSelected =
            platform === null ? filters.platform === null : filters.platform?.folder === platform.folder;

          return (
            <ButtonWithSound
              key={platform?.name ?? 'todos'}
              ref={isSelected ? selectedRef : undefined}
              title={platform ? platform.folder.join('  |  ') : 'Todas as plataformas'}
              onClick={() => selectPlatform(platform)}
              className={tailwindMerge(TILE_BASE_CLASS, isSelected ? 'aero-gel-blue' : '')}>
              <div className="flex items-center gap-3">
                <div className="aero-badge flex size-[40px] items-center justify-center rounded-full">
                  {platform?.imageSrc ? (
                    <img
                      src={resolveRelativePaths(`${PATH_API_PLATFORMS_ASSETS_FOLDER}${platform.imageSrc}`)}
                      width={120}
                      height={120}
                      draggable={false}
                      alt=""
                      className="size-[30px] object-contain drop-shadow-[0_2px_3px_rgba(0,40,90,0.45)]"
                    />
                  ) : (
                    <IconAllPlatforms />
                  )}
                </div>

                <span
                  className={tailwindMerge(
                    'whitespace-nowrap text-[15px] font-semibold tracking-[0.04em]',
                    isSelected ? '' : 'text-[color:var(--aero-ink-soft)] group-focus:text-[color:var(--aero-ink)]',
                  )}>
                  {platform?.name ?? 'Todos'}
                </span>
              </div>
            </ButtonWithSound>
          );
        })}
      </div>

      <ButtonWithSound
        onClick={scrollRight}
        aria-label="rolar plataformas para a direita"
        className="aero-orb aero-focus absolute right-1 z-20 size-[40px]">
        <IconArrow className="rotate-180 text-size4" />
      </ButtonWithSound>
    </div>
  );
};
