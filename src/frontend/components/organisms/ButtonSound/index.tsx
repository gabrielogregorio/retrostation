import { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import { handleClickSound } from '@/components/organisms/ButtonSound/sound';
import { tailwindMerge } from '@/libs/tailwindMerge';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  /** desativa o "foco ao passar o mouse" (útil em listas longas com scroll) */
  focusOnHover?: boolean;
};

/**
 * Botão base do launcher: toca o som de clique e participa da navegação
 * espacial (teclado / controle) porque recebe foco real do DOM.
 * Passar o mouse também foca, então o anel de seleção é sempre o mesmo,
 * seja no mouse, no toque, no teclado ou no controle.
 */
export const ButtonWithSound = ({ onClick, className, focusOnHover = true, onMouseEnter, ...props }: Props) => {
  const handleClick = () => {
    onClick();
    handleClickSound();
  };

  const handleMouseEnter = (event: MouseEvent<HTMLButtonElement>) => {
    // Só o mouse "de verdade" move o foco. Quando a lista rola por causa do
    // controle, o item que passa sob o cursor parado dispara mouseenter e
    // roubaria o foco logo depois de cada movimento.
    const pointerIsDriving = document.body.dataset.inputMode === 'pointer';

    if (focusOnHover && pointerIsDriving && !props.disabled) {
      event.currentTarget.focus({ preventScroll: true });
    }

    onMouseEnter?.(event);
  };

  return (
    <button
      className={tailwindMerge('outline-none focus:outline-none transition-all duration-75 ease-console', className)}
      type="button"
      data-focusable="true"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      {...props}
    />
  );
};
