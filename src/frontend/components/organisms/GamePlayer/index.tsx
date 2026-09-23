/* eslint-disable jsx-a11y/control-has-associated-label */
import { Modal } from '@/components/molecules/Modal';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { GameRun } from '@/components/organisms/GamePlayer/GameRun';
import { HintBar } from '@/components/molecules/HintBar';
import { PATH_API_GAME_ASSETS_FOLDER } from '@/config/index';
import { useInputAction } from '@/global/contexts/ContextInputProvider';
import { Icon } from '@/icons/index';
import { GamesType, RunnersByFolderType } from '@/types/all';
import { resolveRelativePaths } from '@/utils/resolveRelativePaths';

type Props = {
  runnersByFolderAvailableInThisPlatform?: RunnersByFolderType[];
  isOpen: boolean;
  game?: GamesType;
  onClose: () => void;
};

/**
 * Página do jogo: capa grande, descrição e as formas de jogar,
 * no formato do "hub" que o console abre ao escolher um jogo.
 */
export const GamePlayer = ({
  game = undefined,
  onClose,
  isOpen,
  runnersByFolderAvailableInThisPlatform = [],
}: Props) => {
  const gameImage = game?.image ? resolveRelativePaths(`${PATH_API_GAME_ASSETS_FOLDER}${game.image}`) : null;

  // ◯ / Esc fecham a página do jogo antes de qualquer outro atalho
  useInputAction(
    'back',
    () => {
      if (!isOpen) {
        return false;
      }

      onClose();
      return true;
    },
    [isOpen, onClose],
  );

  return (
    <Modal.Root isOpen={isOpen} onClose={onClose} className="bg-black/70 backdrop-blur-2xl">
      {gameImage ? (
        <img
          src={gameImage}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-[70px]"
        />
      ) : undefined}

      <Modal.DialogPanel className="relative flex h-[88vh] w-[min(1240px,92vw)] flex-col overflow-hidden rounded-3xl border-white/10 bg-black/40 shadow-hero animate-surfaceIn">
        <Modal.Content className="vertical-scrollbar flex-1 overflow-y-auto px-10 py-9">
          <div className="flex flex-col gap-9 lg:flex-row">
            {/* capa */}
            <div className="shrink-0">
              <ButtonWithSound
                title="Abrir a imagem do jogo"
                className="block overflow-hidden rounded-2xl border border-white/10 shadow-tile focus:border-white focus:shadow-focus"
                onClick={() =>
                  game?.image
                    ? window.electron.openWithFileSelected(`../assets/games/${game.image}`)
                    : window.electron.openFolder(`../assets/games/${game?.folder}`)
                }>
                {gameImage ? (
                  <img
                    key={gameImage}
                    src={gameImage}
                    width={380}
                    height={500}
                    draggable={false}
                    alt=""
                    className="h-[440px] w-[340px] select-none object-cover"
                  />
                ) : (
                  <div className="flex h-[440px] w-[340px] items-center justify-center bg-gradient-to-br from-deep-600 to-deep-800 text-size2 text-white/45">
                    Sem imagem
                  </div>
                )}
              </ButtonWithSound>
            </div>

            {/* informações + ações */}
            <div className="flex min-w-0 flex-1 flex-col">
              <Modal.DialogTitle className="text-[40px] font-semibold leading-tight tracking-tight text-white">
                {game?.name}
              </Modal.DialogTitle>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <ButtonWithSound
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-size1 text-white/70 hover:bg-white/[0.12] hover:text-white focus:border-white/70 focus:bg-white/[0.18] focus:text-white focus:shadow-focus"
                  onClick={() => window.electron.openFolder(`../content/games/${game?.folder}`)}>
                  <Icon.ComputerDesktop />
                  {game?.folder}
                </ButtonWithSound>

                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-size1 text-white/50">
                  {game?.files.length} {game?.files.length === 1 ? 'arquivo' : 'arquivos'}
                </span>
              </div>

              {game?.description ? (
                <Modal.Description className="mt-5 max-w-[760px] select-none text-size2 leading-relaxed text-white/65">
                  {game.description}
                </Modal.Description>
              ) : undefined}

              <div className="mt-7 flex flex-col gap-5">
                {game?.files.map((file) => (
                  <GameRun
                    key={file.id}
                    file={file}
                    runnersByFolderAvailableInThisPlatform={runnersByFolderAvailableInThisPlatform}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="min-h-[30px]" />
        </Modal.Content>

        <HintBar
          hints={[
            { glyph: 'confirm', label: 'Jogar' },
            { glyph: 'favorite', label: 'Favoritar' },
            { glyph: 'back', label: 'Voltar' },
          ]}
        />
      </Modal.DialogPanel>
    </Modal.Root>
  );
};
