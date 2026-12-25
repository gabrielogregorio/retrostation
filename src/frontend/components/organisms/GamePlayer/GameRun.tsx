import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useGetStateRunner } from '@/global/hooks/useStateRunner';
import { Icon } from '@/icons/index';
import { GamesType, RunnersByFolderType } from '@/types/all';
import { PATH_CONTENT_GAMES_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useInputAction } from '@/global/contexts/ContextInputProvider';
import { playSound } from '@/components/organisms/ButtonSound/sound';

type Props = {
  runnersByFolderAvailableInThisPlatform: RunnersByFolderType[];
  file: GamesType['files'][0];
  /** with more than one file the cards need the file name to tell them apart */
  showFileName?: boolean;
};

export const GameRun = ({ file, runnersByFolderAvailableInThisPlatform, showFileName = false }: Props) => {
  const { runnerStatus } = useGetStateRunner();
  const { userData, updateUserData } = useUserData();

  const runnersByFolderToThisGame = runnersByFolderAvailableInThisPlatform.filter((runnerByFolder) =>
    file.gameRelativePathOrFolder.includes(`/${runnerByFolder.folder}/`),
  );

  const isFavorite = userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder);

  const handleRunCommand = (command: string, variables: Record<string, string>) => {
    window.electron.runCliCommand({ command, variables, path: file.gameRelativePathOrFolder });
  };

  const handleAddGamePlayed = () => {
    if (userData.playHistory.find((playItem) => playItem.path === file.gameRelativePathOrFolder)) {
      return;
    }

    updateUserData({
      ...userData,
      playHistory: [...userData.playHistory, { path: file.gameRelativePathOrFolder, elapsedSeconds: 0 }],
    });
  };

  const handleStartGame = (command: string, variables: Record<string, string>) => {
    playSound('run');
    handleRunCommand(command, variables);
    handleAddGamePlayed();
  };

  const handleToggleFavorite = () => {
    playSound(isFavorite ? 'pop' : 'selection');
    updateUserData({
      ...userData,
      favoriteGamePaths: isFavorite
        ? userData.favoriteGamePaths.filter((favorite) => favorite !== file.gameRelativePathOrFolder)
        : [...userData.favoriteGamePaths, file.gameRelativePathOrFolder],
    });
  };

  // X no controle / F no teclado favorita (não há botão: o foco fica só nos botões de jogar) o arquivo enquanto a página do jogo está aberta
  useInputAction(
    'favorite',
    () => {
      handleToggleFavorite();
      return true;
    },
    [isFavorite, userData],
  );

  return (
    <div className="aero-glass rounded-2xl p-4">
      {showFileName ? (
        <p className="relative mb-3 select-none break-all px-1 text-size1 text-[color:var(--aero-ink-soft)]">
          {file.gameRelativePathOrFolder.split('/').pop()}
        </p>
      ) : undefined}

      <div className="relative flex flex-col gap-3">
        {runnersByFolderToThisGame.map((runnersByThisGame) => (
          <div key={runnersByThisGame.id} className="flex flex-col gap-3">
            {runnersByThisGame.runners.map((runner) => (
              <div key={runner.id}>
                <ButtonWithSound
                  key={runner.name}
                  disabled={runnerStatus.isRunning}
                  onClick={() => {
                    if (file.type === 'file') {
                      const parts = file.gameRelativePathOrFolder.split('/');
                      const filename = parts[parts.length - 1];
                      handleStartGame(runner.command, {
                        gamePath: `${PATH_CONTENT_GAMES_FOLDER}${file.gameRelativePath}`,
                        fileName: filename,
                      });
                    } else {
                      handleStartGame(runner.command, {
                        gameFolder: `${PATH_CONTENT_GAMES_FOLDER}${file.gameRelativeFolder}`,
                      });
                    }
                  }}
                  // the big green gel button, the "Play" of the era
                  className="aero-gel aero-gel-green aero-focus flex w-full select-none items-center justify-center gap-3 px-8 py-4 text-size3 font-semibold focus:scale-[1.02]">
                  {runnerStatus.isRunning ? 'Runner executando...' : `Jogar com ${runner.name}`}
                  <Icon.Play />
                </ButtonWithSound>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
