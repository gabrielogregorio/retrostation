import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { GamesType } from '@/types/all';

type ContextPaginationReturnType = {
  /** lista já filtrada pelo worker; as listas virtualizadas recebem ela inteira */
  gameFilteredLocal: GamesType[];
  /** sobe a cada reset (busca nova), para quem precisa voltar ao topo */
  resetToken: number;
  updateGameFilteredLocal: (newGames: GamesType[]) => void;
  resetPagination: () => void;
};

const ContextPaginationStatus = createContext<ContextPaginationReturnType>({
  updateGameFilteredLocal: () => { },
  resetPagination: () => { },
  gameFilteredLocal: [],
  resetToken: 0,
});

export const ContextPaginationProvider = ({ children }: { children: ReactNode }) => {
  const [gameFilteredLocal, setGameFilteredLocal] = useState<GamesType[]>([]);
  const [resetToken, setResetToken] = useState(0);

  const resetPagination = useCallback(() => {
    setResetToken((prev) => prev + 1);
  }, [setResetToken]);

  const updateGameFilteredLocal = useCallback(
    (newGames: GamesType[]) => {
      setGameFilteredLocal(newGames);
    },
    [setGameFilteredLocal],
  );

  const value = useMemo(
    () => ({
      gameFilteredLocal,
      updateGameFilteredLocal,
      resetPagination,
      resetToken,
    }),
    [gameFilteredLocal, updateGameFilteredLocal, resetPagination, resetToken],
  );

  return <ContextPaginationStatus.Provider value={value}>{children}</ContextPaginationStatus.Provider>;
};

export const usePaginationContext = () => useContext(ContextPaginationStatus);
