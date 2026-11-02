import { useCallback, useEffect, useMemo, useRef } from 'react';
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
  <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
  </svg>
);

const TILE_BASE_CLASS =
  'group relative shrink-0 select-none rounded-[20px] border border-white/10 bg-white/[0.04] px-5 py-3 backdrop-blur-md ' +
  'hover:bg-white/[0.12] focus:bg-white/[0.14] focus:scale-[1.06] focus:border-white/70 focus:shadow-focus';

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
        className="absolute left-0 z-20 flex h-[74px] w-[52px] items-center justify-center rounded-full bg-gradient-to-r from-deep-900/90 to-transparent text-white/60 hover:text-white focus:text-white">
        <IconArrow className="text-size6" />
      </ButtonWithSound>

      <div
        ref={scrollRef}
        className="horizontal-hidden-scrollbar flex w-full items-center gap-3 overflow-x-auto px-[56px] py-2">
        {orderedPlatforms.map((platform) => {
          const isSelected =
            platform === null ? filters.platform === null : filters.platform?.folder === platform.folder;

          return (
            <ButtonWithSound
              key={platform?.name ?? 'todos'}
              ref={isSelected ? selectedRef : undefined}
              title={platform ? platform.folder.join('  |  ') : 'Todas as plataformas'}
              onClick={() => selectPlatform(platform)}
              className={tailwindMerge(
                TILE_BASE_CLASS,
                isSelected ? 'border-white/60 bg-white/[0.16] shadow-tile' : '',
              )}>
              <div className="flex items-center gap-3">
                <div className="flex size-[42px] items-center justify-center text-white/80">
                  {platform?.imageSrc ? (
                    <img
                      src={resolveRelativePaths(`${PATH_API_PLATFORMS_ASSETS_FOLDER}${platform.imageSrc}`)}
                      width={120}
                      height={120}
                      draggable={false}
                      alt=""
                      className="size-[42px] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                    />
                  ) : (
                    <IconAllPlatforms />
                  )}
                </div>

                <div className="flex flex-col items-start">
                  <span
                    className={tailwindMerge(
                      'whitespace-nowrap text-[15px] uppercase tracking-[0.14em] text-white/60 transition-colors',
                      isSelected ? 'text-white' : 'group-hover:text-white/90 group-focus:text-white',
                    )}>
                    {platform?.name ?? 'Todos'}
                  </span>

                  <span
                    className={tailwindMerge(
                      'mt-1 h-[3px] rounded-full bg-white transition-all duration-75 ease-console',
                      isSelected ? 'w-full opacity-100' : 'w-0 opacity-0',
                    )}
                  />
                </div>
              </div>
            </ButtonWithSound>
          );
        })}
      </div>

      <ButtonWithSound
        onClick={scrollRight}
        aria-label="rolar plataformas para a direita"
        className="absolute right-0 z-20 flex h-[74px] w-[52px] items-center justify-center rounded-full bg-gradient-to-l from-deep-900/90 to-transparent text-white/60 hover:text-white focus:text-white">
        <IconArrow className="rotate-180 text-size6" />
      </ButtonWithSound>
    </div>
  );
};
