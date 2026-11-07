import React, { useRef } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { Icon } from '@/icons/index';
import { GamesType } from '@/types/all';
import { formatDuration } from '@/utils/date/formatHour';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';
import { PATH_API_GAME_ASSETS_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useVirtualList } from '@/hooks/useVirtualList';

type LauncerItemProps = {
  setGameSelected: React.Dispatch<React.SetStateAction<GamesType>>;
  games: GamesType[];
};

export const GameListPlayed = ({ games, setGameSelected }: LauncerItemProps) => {
  const { userData } = useUserData();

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
            data-virtual-item="true"
            className="aero-glass aero-focus aero-card-in group flex w-full select-none items-center gap-5 rounded-2xl p-3 text-left transition-transform duration-200 focus:scale-[1.01]">
            <div className="relative shrink-0 overflow-hidden rounded-xl border border-white shadow-[0_0_0_1px_rgba(70,130,190,0.45)]">
              {gameImage ? (
                <img
                  src={gameImage}
                  width={170}
                  height={110}
                  draggable={false}
                  alt=""
                  loading="lazy"
                  className="h-[110px] w-[170px] object-cover"
                />
              ) : (
                <div className="aero-card-empty flex h-[110px] w-[170px] items-center justify-center text-size1">
                  Sem imagem
                </div>
              )}
            </div>

            <div className="relative flex flex-1 flex-col gap-2">
              <h3 className="flex items-center gap-2 text-size4 font-semibold capitalize text-[color:var(--aero-ink)]">
                {game.name}
                {isFavorite ? <Icon.Star className="size-5 fill-[#ffc21a] stroke-[#a77700]" /> : undefined}
              </h3>

              {playHistoric ? (
                <div className="flex items-center gap-2 text-[color:var(--aero-ink-soft)]">
                  <Icon.Clock />
                  <span className="text-size1 tracking-[0.06em]">Tempo jogado</span>
                  <span className="aero-gel aero-gel-green px-3 py-[2px] text-size2 font-semibold">
                    {formatDuration(playHistoric.elapsedSeconds || 0)}
                  </span>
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
