import { useSyncExternalStore } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { isSoundMuted, playSound, setSoundMuted, subscribeSoundMuted } from '@/components/organisms/ButtonSound/sound';
import { Icon } from '@/icons/index';
import { tailwindMerge } from '@/libs/tailwindMerge';

/** Orb that turns every interface sound on and off; the choice survives a restart. */
type Props = {
  className?: string;
  /** class added while the sound is on */
  activeClassName?: string;
  showLabel?: boolean;
};

export const SoundToggle = ({ className = '', activeClassName = 'aero-orb-on', showLabel = false }: Props) => {
  const muted = useSyncExternalStore(subscribeSoundMuted, isSoundMuted);

  return (
    <ButtonWithSound
      title={muted ? 'Ligar os sons' : 'Desligar os sons'}
      aria-label={muted ? 'ligar os sons' : 'desligar os sons'}
      aria-pressed={!muted}
      onClick={() => {
        setSoundMuted(!muted);

        if (muted) {
          playSound('toggle');
        }
      }}
      className={tailwindMerge(className, muted ? '' : activeClassName)}>
      {muted ? (
        <Icon.SpeakerMuted className={showLabel ? 'size-8' : ''} />
      ) : (
        <Icon.SpeakerWave className={showLabel ? 'size-8' : ''} />
      )}
      {showLabel ? <span className="font-semibold">{muted ? 'Som desligado' : 'Som ligado'}</span> : undefined}
    </ButtonWithSound>
  );
};
