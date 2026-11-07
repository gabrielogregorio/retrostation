import { useMemo } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useGetStateRunner } from '@/global/hooks/useStateRunner';
import { Icon } from '@/icons/index';
import { GamesType, RunnersByFolderType } from '@/types/all';
import { formatDuration } from '@/utils/date/formatHour';
import { PATH_CONTENT_GAMES_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useInputAction } from '@/global/contexts/ContextInputProvider';
import { playSound } from '@/components/organisms/ButtonSound/sound';

type Props = {
  runnersByFolderAvailableInThisPlatform: RunnersByFolderType[];
  file: GamesType['files'][0];
};

export const GameRun = ({ file, runnersByFolderAvailableInThisPlatform }: Props) => {
  const { runnerStatus } = useGetStateRunner();
  const { userData, updateUserData } = useUserData();

  const runnersByFolderToThisGame = runnersByFolderAvailableInThisPlatform.filter((runnerByFolder) =>
    file.gameRelativePathOrFolder.includes(`/${runnerByFolder.folder}/`),
  );

  const isFavorite = userData.favoriteGamePaths.includes(file.gameRelativePathOrFolder);

  const handleRunCommand = (command: string) => {
    window.electron.runCliCommand({ command, path: file.gameRelativePathOrFolder });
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

  const handleStartGame = (command: string) => {
    playSound('run');
    handleRunCommand(command);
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

  // □ / F favorita o arquivo enquanto a página do jogo está aberta
  useInputAction(
    'favorite',
    () => {
      handleToggleFavorite();
      return true;
    },
    [isFavorite, userData],
  );

  const historyWithThisFile = useMemo(
    () => userData.playHistory.find((playItem) => file.gameRelativePathOrFolder === playItem.path),
    [userData],
  );

  return (
    <div className="aero-glass rounded-2xl p-4">
      <div className="relative flex items-start gap-3">
        <ButtonWithSound
          title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          className={`aero-orb aero-focus size-[42px] ${isFavorite ? 'aero-orb-on' : ''}`}
          onClick={handleToggleFavorite}>
          {isFavorite ? (
            <Icon.Star className="fill-[#ffd23f] stroke-[#a77700]" />
          ) : (
            <Icon.Star className="stroke-current" />
          )}
        </ButtonWithSound>

        <ButtonWithSound
          className="aero-focus min-w-0 flex-1 break-all rounded-lg px-2 py-2 text-left text-size1 text-[color:var(--aero-ink-soft)] hover:bg-white/70"
          onClick={() => window.electron.openWithFileSelected(`../content/games/${file.gameRelativePathOrFolder}`)}>
          {file.gameRelativePathOrFolder}
        </ButtonWithSound>

        {historyWithThisFile ? (
          <div className="aero-gel aero-gel-green flex shrink-0 items-center gap-2 px-3 py-[6px]">
            <Icon.Clock />
            <span className="text-size1">{formatDuration(historyWithThisFile.elapsedSeconds || 0)}</span>
          </div>
        ) : undefined}
      </div>

      <div className="relative mt-3 flex flex-col gap-3">
        {runnersByFolderToThisGame.map((runnersByThisGame) => (
          <div key={runnersByThisGame.id} className="flex flex-col gap-3">
            {runnersByThisGame.runners.map((runner) => (
              <div key={runner.id}>
                {runner.message ? (
                  <div className="mb-2 flex items-center gap-2 rounded-lg border border-[#e0b84a] bg-[#fff7d6] px-3 py-2 text-size1 text-[#6b4a00]">
                    <Icon.ExclamationTriangle />
                    <span>{runner.message}</span>
                  </div>
                ) : undefined}

                <ButtonWithSound
                  key={runner.name}
                  disabled={runnerStatus.isRunning}
                  onClick={() => {
                    if (file.type === 'file') {
                      const parts = file.gameRelativePathOrFolder.split('/');
                      const filename = parts[parts.length - 1];
                      handleStartGame(
                        runner.command
                          .replace('$gamePath', `${PATH_CONTENT_GAMES_FOLDER}${file.gameRelativePath}`)
                          .replace('$fileName', filename),
                      );
                    } else {
                      handleStartGame(
                        runner.command.replace('$gameFolder', `${PATH_CONTENT_GAMES_FOLDER}${file.gameRelativeFolder}`),
                      );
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
