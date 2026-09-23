import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

type ContextAmbientType = {
  ambientImage: string | null;
  setAmbientImage: (image: string | null) => void;
};

const ContextAmbient = createContext<ContextAmbientType>({
  ambientImage: null,
  setAmbientImage: () => {},
});

/** Guarda a arte do item em foco para o fundo da tela reagir à navegação. */
export const ContextAmbientProvider = ({ children }: { children: ReactNode }) => {
  const [ambientImage, setAmbientImage] = useState<string | null>(null);
  const value = useMemo(() => ({ ambientImage, setAmbientImage }), [ambientImage]);

  return <ContextAmbient.Provider value={value}>{children}</ContextAmbient.Provider>;
};

export const useAmbient = () => useContext(ContextAmbient);
