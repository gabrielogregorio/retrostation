import { Description, Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { HTMLAttributes, ReactNode, useEffect, useRef } from 'react';
import { playSound } from '@/components/organisms/ButtonSound/sound';
import { tailwindMerge } from '@/libs/tailwindMerge';

interface RootProps {
  isOpen: boolean;
  className?: string;
  children: ReactNode;
  onClose: () => void;
}

const Root = ({ children, isOpen, onClose, className = '' }: RootProps) => {
  const wasOpen = useRef(isOpen);

  // every window opens and closes with its own sound, like the desktop of the time
  useEffect(() => {
    if (isOpen !== wasOpen.current) {
      playSound(isOpen ? 'modalOpen' : 'modalClose');
      wasOpen.current = isOpen;
    }
  }, [isOpen]);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className={tailwindMerge(
        'aero-overlay fixed left-0 top-0 z-50 flex h-screen w-screen items-center justify-center overflow-hidden',
        className,
      )}>
      {children}
    </Dialog>
  );
};

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  /** text on the glass title bar */
  windowTitle?: ReactNode;
  onClose?: () => void;
  bodyClassName?: string;
};

const IconClose = () => (
  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M2 2l8 8M10 2l-8 8" />
  </svg>
);

/** A Vista style window: glass title bar, red close caption, white body. */
const CustomDialogPanel = ({
  children,
  className,
  windowTitle = undefined,
  onClose = undefined,
  bodyClassName = '',
  ...rest
}: PanelProps) => (
  <DialogPanel className={tailwindMerge('aero-window aero-window-in relative flex flex-col', className)} {...rest}>
    <div className="aero-window-title flex shrink-0 items-center justify-between pl-4">
      <span className="relative truncate text-size1 font-semibold">{windowTitle}</span>

      {onClose ? (
        <button
          type="button"
          aria-label="fechar"
          data-focusable="true"
          onClick={onClose}
          className="aero-caption-close relative mr-2 grid place-items-center self-start outline-none transition-[filter] hover:brightness-110">
          <IconClose />
        </button>
      ) : undefined}
    </div>

    <div className={tailwindMerge('aero-window-body flex min-h-0 flex-1 flex-col rounded-b-[11px]', bodyClassName)}>
      {children}
    </div>
  </DialogPanel>
);

const CustomTitle = ({ children, ...rest }: HTMLAttributes<HTMLHeadingElement>) => (
  <DialogTitle {...rest}>{children}</DialogTitle>
);

const CustomDescription = ({ children, ...rest }: HTMLAttributes<HTMLParagraphElement>) => (
  <Description {...rest}>{children}</Description>
);

const CustomContent = ({ children, ...rest }: HTMLAttributes<HTMLDivElement>) => <div {...rest}>{children}</div>;

export const Modal = {
  Root,
  DialogPanel: CustomDialogPanel,
  DialogTitle: CustomTitle,
  Description: CustomDescription,
  Content: CustomContent,
};
