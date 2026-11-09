import React, { useRef } from 'react';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { GamesType } from '@/types/all';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';
import { PATH_API_GAME_ASSETS_FOLDER, PATH_API_PLATFORMS_ASSETS_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useFiltersContext } from '@/global/contexts/ContextFiltersProvider';
import { useVirtualList } from '@/hooks/useVirtualList';

type LauncerItemProps = {
  setGameSelected: React.Dispatch<React.SetStateAction<GamesType>>;
  games: GamesType[];
};

export const GameList = ({ games, setGameSelected }: LauncerItemProps) => {
  const { userData } = useUserData();
  const { globalData } = useGlobalDataContext();
  const { filters } = useFiltersContext();
  // with one console picked every card is from it, so the badge only says it again
  const showPlatformBadge = filters.platform === null;

  const gridRef = useRef<HTMLDivElement>(null);
  const { startIndex, endIndex, topSpacer, bottomSpacer } = useVirtualList({
    itemCount: games.length,
    listRef: gridRef,
  });

  // na primeira passada ainda não há medida: renderiza um punhado para medir
  const visibleGames = endIndex > startIndex ? games.slice(startIndex, endIndex) : games.slice(0, 24);

  return (
    <div
      ref={gridRef}
      // card 20% menor em w e h (289x385 -> 230x307): a grade encaixa
      // quantas colunas couberem, em vez de esticar o card para preencher
      className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(150px,230px))] justify-center gap-x-6 gap-y-8"
      key="default-cards">
      {topSpacer > 0 ? <div style={{ gridColumn: '1 / -1', height: topSpacer }} aria-hidden="true" /> : undefined}

      {visibleGames.map((game, index) => {
        const isFavorite = game.files.find((file) => {
          if (!userData) {
            return false;
          }

          return userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder);
        });

        const findPlatform = showPlatformBadge
          ? globalData.platforms.find((item) => item.folder.includes(game.folder))
          : undefined;
        const pathResolved = game.files[0];
        const gameImage = game.image ? resolveRelativePaths(`${PATH_API_GAME_ASSETS_FOLDER}${game.image}`) : null;

        return (
          <ButtonWithSound
            key={`default-cards-${game.name}-${pathResolved.gameRelativePathOrFolder}`}
            onClick={() => setGameSelected(game)}
            data-nodo={`data-nodo-${game.name}-${pathResolved.gameRelativePathOrFolder}`}
            data-virtual-item="true"
            // cards enter one after the other on the first screen; while scrolling they just appear
            style={startIndex === 0 ? { animationDelay: `${Math.min(index, 18) * 28}ms` } : undefined}
            className={`aero-card group relative select-none text-left ${startIndex === 0 ? 'aero-card-in' : ''}`}>
            <div className="aero-card-frame">
              {gameImage ? (
                <img
                  src={gameImage}
                  width={320}
                  height={420}
                  draggable={false}
                  alt=""
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover"
                />
              ) : (
                <div className="aero-card-empty flex aspect-[3/4] w-full items-center justify-center px-3 text-center text-size2 font-semibold">
                  {game.name}
                </div>
              )}

              {isFavorite ? (
                <span className="aero-badge absolute right-3 top-3 grid size-[34px] place-items-center rounded-full">
                  <Icon.Star className="size-[22px] fill-[#ffc21a] stroke-[#a77700]" />
                </span>
              ) : undefined}

              {findPlatform ? (
                <span className="aero-badge absolute bottom-3 right-3 grid size-[38px] place-items-center rounded-full">
                  <img
                    src={resolveRelativePaths(`${PATH_API_PLATFORMS_ASSETS_FOLDER}${findPlatform.imageSrc}`)}
                    width={120}
                    height={120}
                    draggable={false}
                    alt=""
                    className="size-[26px] object-contain"
                  />
                </span>
              ) : undefined}
            </div>

            <div className="aero-card-title mt-2 truncate px-1 text-size2 font-semibold">{game.name}</div>
          </ButtonWithSound>
        );
      })}

      {bottomSpacer > 0 ? <div style={{ gridColumn: '1 / -1', height: bottomSpacer }} aria-hidden="true" /> : undefined}
    </div>
  );
};
