import { useState } from 'react';
import { GamePlayer } from '@/components/organisms/GamePlayer';
import { useFiltersContext } from '@/global/contexts/ContextFiltersProvider';
import { GameList } from '@/page/Launcher/Games/GameList';
import { GameListPlayed } from '@/page/Launcher/Games/GameListPlayed';
import { GamesType, RunnersByFolderType } from '@/types/all';
import { useInLoadingContext } from '@/global/contexts/ContextInLoadingProvider';
import { usePaginationContext } from '@/global/contexts/ContextPaginationProvider';
import { useTabScrollMemory } from '@/hooks/useTabScrollMemory';

type LauncerItemProps = {
  runnersByFolderAvailableInThisPlatform: RunnersByFolderType[];
};

const SKELETON_TILES = Array.from({ length: 12 }, (_, index) => index);

export const Games = ({ runnersByFolderAvailableInThisPlatform }: LauncerItemProps) => {
  const [gameSelected, setGameSelected] = useState<GamesType | null>(null);
  const { filters } = useFiltersContext();
  // a lista inteira vai para as listas virtualizadas: elas só montam o que cabe na tela
  const { gameFilteredLocal } = usePaginationContext();
  const { inLoading } = useInLoadingContext();

  // cada plataforma/tela mantém a própria posição de leitura
  useTabScrollMemory({
    tabKey: `${filters.screen}::${filters.platform?.folder?.join('|') ?? 'todos'}`,
  });

  const isEmpty = !inLoading && gameFilteredLocal.length === 0;

  return (
    <div className="relative">
      <GamePlayer
        isOpen={!!gameSelected}
        game={gameSelected}
        onClose={() => setGameSelected(null)}
        runnersByFolderAvailableInThisPlatform={runnersByFolderAvailableInThisPlatform}
      />

      {!inLoading ? (
        <div key="data">
          {filters.screen === 'favorites' || filters.screen === 'home' ? (
            <GameList games={gameFilteredLocal} setGameSelected={setGameSelected} key={filters.screen} />
          ) : (
            <GameListPlayed key="time-played" games={gameFilteredLocal} setGameSelected={setGameSelected} />
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(150px,230px))] justify-center gap-5 lg:gap-6">
          {SKELETON_TILES.map((tile) => (
            <div key={tile} className="aero-glass aspect-[3/4] animate-pulse rounded-[14px]" />
          ))}
        </div>
      )}

      {isEmpty ? (
        <div className="aero-glass aero-window-in mx-auto mt-20 flex max-w-[560px] flex-col items-center justify-center gap-3 rounded-2xl px-10 py-8 text-center">
          <p className="relative text-size6 font-semibold">Nenhum jogo por aqui</p>
          <p className="relative text-size2 text-[color:var(--aero-ink-soft)]">
            Ajuste a busca, troque de plataforma ou atualize a biblioteca no ícone de sincronizar.
          </p>
        </div>
      ) : undefined}

      <div className="min-h-[90px]" />
    </div>
  );
};
