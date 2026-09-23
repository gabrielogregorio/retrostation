import React, { useRef } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { GamesType } from '@/types/all';
import { formatDuration } from '@/utils/date/formatHour';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';
import { PATH_API_GAME_ASSETS_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useAmbient } from '@/global/contexts/ContextAmbientProvider';
import { useVirtualList } from '@/hooks/useVirtualList';

type LauncerItemProps = {
  setGameSelected: React.Dispatch<React.SetStateAction<GamesType>>;
  games: GamesType[];
};

export const GameListPlayed = ({ games, setGameSelected }: LauncerItemProps) => {
  const { userData } = useUserData();
  const { setAmbientImage } = useAmbient();

  const listRef = useRef<HTMLDivElement>(null);
  const { startIndex, endIndex, topSpacer, bottomSpacer } = useVirtualList({
    itemCount: games.length,
    listRef,
  });

  const visibleGames = endIndex > startIndex ? games.slice(startIndex, endIndex) : games.slice(0, 12);

  return (
    <div className="mt-6 flex flex-col gap-3" key="custom-cards" ref={listRef}>
      {topSpacer > 0 ? <div style={{ height: topSpacer }} aria-hidden="true" /> : undefined}

      {visibleGames.map((game) => {
        const isFavorite = game.files.find((file) =>
          userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder),
        );
        const playHistoric = userData.playHistory.find((filePlayed) =>
          game.files.find((file) => file.gameRelativePathOrFolder === filePlayed.path),
        );

        const pathResolved = game.files?.[0];
        const gameImage = game.image ? resolveRelativePaths(`${PATH_API_GAME_ASSETS_FOLDER}${game.image}`) : null;

        return (
          <ButtonWithSound
            key={`time-game-cards-${game.name}-${pathResolved.gameRelativePathOrFolder}`}
            onClick={() => setGameSelected(game)}
            onFocus={() => setAmbientImage(gameImage)}
            data-virtual-item="true"
            className="group flex w-full select-none items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left backdrop-blur-md hover:bg-white/[0.1] focus:scale-[1.01] focus:border-white/70 focus:bg-white/[0.14] focus:shadow-focus">
            <div className="shrink-0 overflow-hidden rounded-xl">
              {gameImage ? (
                <img
                  src={gameImage}
                  width={170}
                  height={110}
                  draggable={false}
                  alt=""
                  loading="lazy"
                  className="h-[110px] w-[170px] object-cover brightness-90 transition-all duration-75 group-focus:brightness-110"
                />
              ) : (
                <div className="flex h-[110px] w-[170px] items-center justify-center bg-gradient-to-br from-deep-600 to-deep-800 text-size1 text-white/40">
                  Sem imagem
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <h3 className="flex items-center gap-2 text-size4 font-semibold capitalize text-white/85 group-focus:text-white">
                {game.name}
                {isFavorite ? <Icon.Star className="size-5 fill-yellow-400 stroke-white/20" /> : undefined}
              </h3>

              {playHistoric ? (
                <div className="flex items-center gap-2 text-white/55">
                  <Icon.Clock />
                  <span className="text-size1 uppercase tracking-[0.14em]">Tempo jogado</span>
                  <span className="text-size2 text-white/80">{formatDuration(playHistoric.elapsedSeconds || 0)}</span>
                </div>
              ) : undefined}
            </div>
          </ButtonWithSound>
        );
      })}

      {bottomSpacer > 0 ? <div style={{ height: bottomSpacer }} aria-hidden="true" /> : undefined}
    </div>
  );
};
