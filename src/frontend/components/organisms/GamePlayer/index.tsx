/* eslint-disable jsx-a11y/control-has-associated-label */
import { Modal } from '@/components/molecules/Modal';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { GameRun } from '@/components/organisms/GamePlayer/GameRun';
import { PATH_API_GAME_ASSETS_FOLDER } from '@/config/index';
import { useInputAction } from '@/global/contexts/ContextInputProvider';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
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
  const { userData } = useUserData();
  // passive star only: X (controller) / F (keyboard) toggles it, there is no button to focus
  const isFavorite = Boolean(
    game?.files.some((file) => userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder)),
  );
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
    <Modal.Root isOpen={isOpen} onClose={onClose}>
      <Modal.DialogPanel
        windowTitle={game?.name}
        className="h-[88vh] w-[min(1240px,92vw)]"
        bodyClassName="overflow-hidden">
        <Modal.Content className="aero-scrollbar relative flex-1 overflow-y-auto overflow-x-hidden px-10 py-8">
          {/* the cover, blurred and faded, tints the window like a wallpaper */}
          {gameImage ? (
            <img
              src={gameImage}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.12] blur-[40px]"
            />
          ) : undefined}

          <div className="relative flex flex-col gap-9 lg:flex-row">
            {/* capa */}
            <div className="shrink-0">
              <ButtonWithSound
                title="Abrir a imagem do jogo"
                className="aero-card block"
                onClick={() =>
                  game?.image
                    ? window.electron.openWithFileSelected(`../assets/games/${game.image}`)
                    : window.electron.openFolder(`../assets/games/${game?.folder}`)
                }>
                <div className="aero-card-frame">
                  {gameImage ? (
                    <img
                      key={gameImage}
                      src={gameImage}
                      width={380}
                      height={500}
                      draggable={false}
                      alt=""
                      className="h-[440px] w-[330px] select-none object-cover"
                    />
                  ) : (
                    <div className="aero-card-empty flex h-[440px] w-[330px] items-center justify-center text-size2">
                      Sem imagem
                    </div>
                  )}
                </div>
              </ButtonWithSound>
            </div>

            {/* informações + ações */}
            <div className="flex min-w-0 flex-1 flex-col">
              <Modal.DialogTitle className="text-[38px] font-semibold leading-tight tracking-tight text-[color:var(--aero-ink)] [text-shadow:0_1px_0_#fff]">
                {game?.name}
                {isFavorite ? (
                  <Icon.Star className="ml-3 inline size-8 fill-[#ffd23f] stroke-[#a77700] align-[-2px]" />
                ) : undefined}
              </Modal.DialogTitle>

              {game?.description ? (
                <Modal.Description className="mt-5 max-w-[760px] select-none text-size2 leading-relaxed text-[color:var(--aero-ink-soft)]">
                  {game.description}
                </Modal.Description>
              ) : undefined}

              <div className="mt-7 flex flex-col gap-5">
                {game?.files.map((file) => (
                  <GameRun
                    key={file.id}
                    file={file}
                    runnersByFolderAvailableInThisPlatform={runnersByFolderAvailableInThisPlatform}
                    showFileName={(game?.files.length ?? 0) > 1}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="min-h-[30px]" />
        </Modal.Content>
      </Modal.DialogPanel>
    </Modal.Root>
  );
};
