import { useEffect, useRef, useState } from 'react';
import { playSound } from '@/components/organisms/ButtonSound/sound';
import { useInputContext } from '@/global/contexts/ContextInputProvider';
import { tailwindMerge } from '@/libs/tailwindMerge';
import { controllerName } from './controllerLabels';

const TOAST_DURATION_IN_MS = 3200;

const IconController = ({ className = '' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={tailwindMerge('size-6', className)}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7">
    <path
      d="M7 8h10c2.6 0 4.2 2.4 4.6 6.2.3 2.6-.6 4.3-2.2 4.3-1.4 0-2.3-1.5-3.4-2.7H8c-1.1 1.2-2 2.7-3.4 2.7-1.6 0-2.5-1.7-2.2-4.3C2.8 10.4 4.4 8 7 8Z"
      strokeLinejoin="round"
    />
    <path d="M7.5 11v3.5M5.8 12.75h3.4" strokeLinecap="round" />
    <circle cx="16" cy="11.5" r=".9" fill="currentColor" />
    <circle cx="18" cy="13.5" r=".9" fill="currentColor" />
  </svg>
);

type Toast = { id: number; text: string; connected: boolean };

/** Pops a balloon with a sound when a controller connects or leaves, like the tray balloons of the time. */
export const ControllerToast = () => {
  const { connectedGamepads } = useInputContext();
  const [toast, setToast] = useState<Toast | null>(null);
  const previousIds = useRef<string[] | null>(null);

  useEffect(() => {
    const ids = connectedGamepads.map((pad) => pad.id);
    const previous = previousIds.current;
    previousIds.current = ids;

    // first run: the pads already plugged in at startup do not need a balloon
    if (previous === null) {
      return undefined;
    }

    const added = connectedGamepads.find((pad) => !previous.includes(pad.id));
    const removed = previous.length > ids.length;

    if (!added && !removed) {
      return undefined;
    }

    playSound(added ? 'accept' : 'error');
    setToast({
      id: Date.now(),
      connected: Boolean(added),
      text: added ? `${controllerName(added.kind)} conectado` : 'Controle desconectado',
    });

    const timer = window.setTimeout(() => setToast(null), TOAST_DURATION_IN_MS);

    return () => window.clearTimeout(timer);
  }, [connectedGamepads]);

  if (!toast) {
    return null;
  }

  return (
    <div
      key={toast.id}
      role="status"
      className="aero-glass aero-toast-in fixed right-8 top-6 z-[60] flex items-center gap-3 rounded-xl px-5 py-3">
      <span
        className={tailwindMerge(
          'relative grid size-10 place-items-center rounded-full text-white',
          toast.connected ? 'aero-key aero-key-a' : 'aero-key aero-key-b',
        )}>
        <IconController className="size-6" />
      </span>
      <span className="relative text-size2 font-semibold">{toast.text}</span>
    </div>
  );
};

/** Which controller is plugged in. */
export const ControllerStatus = () => {
  const { connectedGamepads } = useInputContext();
  const first = connectedGamepads[0];

  return (
    <div
      className={tailwindMerge(
        'aero-gel flex items-center gap-2 py-[5px] pl-2 pr-4 text-size1 font-semibold',
        first ? 'aero-gel-green aero-pulse' : '',
      )}
      title={first?.id ?? 'Nenhum controle conectado'}>
      <IconController className="size-6" />
      <span>{first ? controllerName(first.kind) : 'Sem controle'}</span>
      {connectedGamepads.length > 1 ? <span>+{connectedGamepads.length - 1}</span> : undefined}
    </div>
  );
};
