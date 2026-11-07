import { useSyncExternalStore } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { isSoundMuted, playSound, setSoundMuted, subscribeSoundMuted } from '@/components/organisms/ButtonSound/sound';
import { Icon } from '@/icons/index';
import { tailwindMerge } from '@/libs/tailwindMerge';

/** Orb that turns every interface sound on and off; the choice survives a restart. */
export const SoundToggle = ({ className = '' }: { className?: string }) => {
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
      className={tailwindMerge(className, muted ? '' : 'aero-orb-on')}>
      {muted ? <Icon.SpeakerMuted /> : <Icon.SpeakerWave />}
    </ButtonWithSound>
  );
};
