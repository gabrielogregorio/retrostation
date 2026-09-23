import { ControllerGlyph, GlyphName } from '@/components/atoms/ControllerGlyph';
import { tailwindMerge } from '@/libs/tailwindMerge';
import { useInputContext } from '@/global/contexts/ContextInputProvider';

export type Hint = { glyph: GlyphName; label: string };

/** Barra inferior de dicas, no espírito da barra de contexto do PS5. */
export const HintBar = ({ hints, className = '' }: { hints: Hint[]; className?: string }) => {
  const { gamepadKind, connectedGamepads } = useInputContext();

  return (
    <div
      className={tailwindMerge(
        'pointer-events-none fixed bottom-0 left-0 right-0 z-40 flex items-center justify-end gap-6 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-10 py-4 text-[13px] uppercase tracking-[0.12em] text-white/70',
        className,
      )}>
      {connectedGamepads.length > 1 ? (
        <span className="mr-auto normal-case tracking-normal text-white/45">
          {connectedGamepads.length} controles conectados
        </span>
      ) : undefined}

      {hints.map((hint) => (
        <span className="flex items-center gap-2" key={`${hint.glyph}-${hint.label}`}>
          <ControllerGlyph name={hint.glyph} kind={gamepadKind} />
          {hint.label}
        </span>
      ))}
    </div>
  );
};
