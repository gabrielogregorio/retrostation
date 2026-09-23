import React, { useRef } from 'react';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { GamesType } from '@/types/all';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';
import { PATH_API_GAME_ASSETS_FOLDER, PATH_API_PLATFORMS_ASSETS_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useAmbient } from '@/global/contexts/ContextAmbientProvider';
import { useVirtualList } from '@/hooks/useVirtualList';

type LauncerItemProps = {
  setGameSelected: React.Dispatch<React.SetStateAction<GamesType>>;
  games: GamesType[];
};

export const GameList = ({ games, setGameSelected }: LauncerItemProps) => {
  const { userData } = useUserData();
  const { globalData } = useGlobalDataContext();
  const { setAmbientImage } = useAmbient();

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
      className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(150px,230px))] justify-center gap-5 lg:gap-6"
      key="default-cards">
      {topSpacer > 0 ? <div style={{ gridColumn: '1 / -1', height: topSpacer }} aria-hidden="true" /> : undefined}

      {visibleGames.map((game) => {
        const isFavorite = game.files.find((file) => {
          if (!userData) {
            return false;
          }

          return userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder);
        });

        const findPlatform = globalData.platforms.find((item) => item.folder.includes(game.folder));
        const pathResolved = game.files[0];
        const gameImage = game.image ? resolveRelativePaths(`${PATH_API_GAME_ASSETS_FOLDER}${game.image}`) : null;

        return (
          <ButtonWithSound
            key={`default-cards-${game.name}-${pathResolved.gameRelativePathOrFolder}`}
            onClick={() => setGameSelected(game)}
            onFocus={() => setAmbientImage(gameImage)}
            data-nodo={`data-nodo-${game.name}-${pathResolved.gameRelativePathOrFolder}`}
            data-virtual-item="true"
            className="group relative select-none rounded-2xl text-left focus:z-20 focus:scale-[1.06]">
            {/* capa */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-tile transition-all duration-75 ease-console group-hover:border-white/40 group-focus:border-white group-focus:shadow-focus">
              {gameImage ? (
                <img
                  src={gameImage}
                  width={320}
                  height={420}
                  draggable={false}
                  alt=""
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover brightness-[0.88] transition-all duration-75 ease-console group-hover:brightness-100 group-focus:scale-[1.04] group-focus:brightness-110"
                />
              ) : (
                <div className="flex aspect-[3/4] w-full items-center justify-center bg-gradient-to-br from-deep-600 to-deep-800 text-size1 text-white/40">
                  Sem imagem
                </div>
              )}

              {/* brilho que aparece quando o item está selecionado */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />

              {isFavorite ? (
                <Icon.Star className="absolute right-2 top-2 size-[34px] rounded-full bg-black/60 p-[6px] fill-yellow-400 stroke-white/30 backdrop-blur-md" />
              ) : undefined}

              {findPlatform ? (
                <div className="absolute bottom-2 right-2 rounded-full border border-white/15 bg-black/45 p-[6px] backdrop-blur-md">
                  <img
                    src={resolveRelativePaths(`${PATH_API_PLATFORMS_ASSETS_FOLDER}${findPlatform.imageSrc}`)}
                    width={120}
                    height={120}
                    draggable={false}
                    alt=""
                    className="size-[28px] object-contain"
                  />
                </div>
              ) : undefined}
            </div>

            <div className="mt-3 truncate px-1 text-size2 font-semibold text-white/65 transition-colors duration-75 group-hover:text-white group-focus:text-white">
              {game.name}
            </div>
          </ButtonWithSound>
        );
      })}

      {bottomSpacer > 0 ? (
        <div style={{ gridColumn: '1 / -1', height: bottomSpacer }} aria-hidden="true" />
      ) : undefined}
    </div>
  );
};
