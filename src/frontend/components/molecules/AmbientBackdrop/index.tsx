/** Fundo fixo da tela: gradiente azul profundo, sem reagir ao item em foco. */
export const AmbientBackdrop = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    <div className="absolute inset-0 bg-gradient-to-b from-deep-700/70 via-deep-800/85 to-deep-900" />
    <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />
    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
  </div>
);
