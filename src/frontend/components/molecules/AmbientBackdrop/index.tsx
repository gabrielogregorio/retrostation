import { useAmbient } from '@/global/contexts/ContextAmbientProvider';

/**
 * Fundo dinâmico: a capa do jogo em foco entra desfocada por trás da interface,
 * com brilho suave no topo - a tela "respira" conforme você navega.
 */
export const AmbientBackdrop = () => {
  const { ambientImage } = useAmbient();

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {ambientImage ? (
        <img
          key={ambientImage}
          src={ambientImage}
          alt=""
          draggable={false}
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 blur-[90px] saturate-150 animate-ambient"
          style={{ animationDelay: '0ms' }}
        />
      ) : undefined}

      <div className="absolute inset-0 bg-gradient-to-b from-deep-700/70 via-deep-800/85 to-deep-900" />
      <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
    </div>
  );
};
