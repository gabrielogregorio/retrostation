import { ReactNode } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { tailwindMerge } from '@/libs/tailwindMerge';

type Props = {
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
};

const NUMBERS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const FIRST_ROW = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const SECOND_ROW = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const THIRD_ROW = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

const KEY_CLASS =
  'flex h-[52px] min-w-[52px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] ' +
  'text-size3 font-semibold text-white/80 hover:bg-white/[0.14] hover:text-white ' +
  'focus:scale-110 focus:border-white focus:bg-white/[0.2] focus:text-white focus:shadow-focus';

const Key = ({ label, onClick, className = '' }: { label: ReactNode; onClick: () => void; className?: string }) => (
  <ButtonWithSound onClick={onClick} className={tailwindMerge(KEY_CLASS, className)}>
    {label}
  </ButtonWithSound>
);

const IconBackspace = () => (
  <svg
    viewBox="0 0 24 18"
    className="size-6"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M22 3H7L1 9l6 6h15a2 2 0 002-2V5a2 2 0 00-2-2zM18 9l-4 4M14 9l4 4" />
  </svg>
);

/** Teclado na tela para digitar a busca usando só o controle (ou o toque). */
export const VirtualKeyboard = ({ onKey, onBackspace, onClear }: Props) => (
  <div className="flex flex-col items-center gap-2">
    <div className="flex gap-2">
      {NUMBERS.map((key) => (
        <Key key={key} label={key} onClick={() => onKey(key)} />
      ))}
    </div>

    <div className="flex gap-2">
      {FIRST_ROW.map((key) => (
        <Key key={key} label={key} onClick={() => onKey(key)} />
      ))}
    </div>

    <div className="flex gap-2 pl-6">
      {SECOND_ROW.map((key) => (
        <Key key={key} label={key} onClick={() => onKey(key)} />
      ))}
    </div>

    <div className="flex gap-2 pl-12">
      {THIRD_ROW.map((key) => (
        <Key key={key} label={key} onClick={() => onKey(key)} />
      ))}
    </div>

    <div className="mt-1 flex gap-2">
      <Key label="ESPAÇO" onClick={() => onKey(' ')} className="w-[300px] text-size1 tracking-[0.2em]" />
      <Key label={<IconBackspace />} onClick={onBackspace} className="w-[110px]" aria-label="apagar" />
      <Key label="LIMPAR" onClick={onClear} className="w-[130px] text-size1 tracking-[0.12em]" />
    </div>
  </div>
);
