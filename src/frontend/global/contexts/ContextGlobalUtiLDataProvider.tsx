import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { GlobalDataType } from '@/types/all';

const ContextGlobalData = createContext<{
  globalData: GlobalDataType;
  setUpdateGlobalData: React.Dispatch<React.SetStateAction<GlobalDataType>>;
}>({
  setUpdateGlobalData: () => {},
  globalData: {
    descriptions: [],
    games: [],
    platforms: [],
    runnersByFolder: [],
  },
});

type contextGlobalData = {
  children: ReactNode;
};

export const ContextGlobalDataProvider = ({ children }: contextGlobalData) => {
  const [globalData, setUpdateGlobalData] = useState<GlobalDataType>({
    descriptions: [],
    games: [],
    platforms: [],
    runnersByFolder: [],
  });

  const [loadError, setLoadError] = useState<Error | null>(null);

  useEffect(() => {
    window.electron
      .getGlobalData()
      .then((data: GlobalDataType) => setUpdateGlobalData(data))
      .catch(setLoadError);

    const unsubscribe = window.electron.whenGameDataUpdated((updatedData) => {
      setUpdateGlobalData((prev) => ({
        ...prev,
        games: updatedData,
      }));
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({ setUpdateGlobalData, globalData }), [globalData]);

  // thrown here so the error screen shows it: a rejected promise alone would leave an empty launcher
  if (loadError) {
    throw loadError;
  }

  return <ContextGlobalData value={value}>{children}</ContextGlobalData>;
};

export const useGlobalDataContext = () => useContext(ContextGlobalData);
