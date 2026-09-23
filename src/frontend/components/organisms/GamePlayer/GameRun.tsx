import { useMemo } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useGetStateRunner } from '@/global/hooks/useStateRunner';
import { Icon } from '@/icons/index';
import { GamesType, RunnersByFolderType } from '@/types/all';
import { formatDuration } from '@/utils/date/formatHour';
import { PATH_CONTENT_GAMES_FOLDER } from '@/config/index';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useInputAction } from '@/global/contexts/ContextInputProvider';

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
    handleRunCommand(command);
    handleAddGamePlayed();
  };

  const handleToggleFavorite = () => {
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
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
      <div className="flex items-start gap-3">
        <ButtonWithSound
          title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          className="flex size-[42px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] hover:bg-white/[0.14] focus:border-white/70 focus:bg-white/[0.18] focus:shadow-focus"
          onClick={handleToggleFavorite}>
          {isFavorite ? (
            <Icon.Star className="fill-yellow-400 stroke-white/20" />
          ) : (
            <Icon.Star className="stroke-white/80" />
          )}
        </ButtonWithSound>

        <ButtonWithSound
          className="min-w-0 flex-1 break-all rounded-xl px-2 py-2 text-left text-size1 text-white/55 hover:bg-white/10 hover:text-white focus:bg-white/[0.16] focus:text-white focus:shadow-focus"
          onClick={() => window.electron.openWithFileSelected(`../content/games/${file.gameRelativePathOrFolder}`)}>
          {file.gameRelativePathOrFolder}
        </ButtonWithSound>

        {historyWithThisFile ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-white/60">
            <Icon.Clock />
            <span className="text-size1">{formatDuration(historyWithThisFile.elapsedSeconds || 0)}</span>
          </div>
        ) : undefined}
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {runnersByFolderToThisGame.map((runnersByThisGame) => (
          <div key={runnersByThisGame.id} className="flex flex-col gap-3">
            {runnersByThisGame.runners.map((runner) => (
              <div key={runner.id}>
                {runner.message ? (
                  <div className="mb-2 flex items-center gap-2 text-size1 text-amber-200/80">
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
                  // botão principal em pílula branca, como o "Jogar" do console
                  className="flex w-full select-none items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-size3 font-semibold text-deep-900 hover:bg-white focus:scale-[1.02] focus:shadow-focus disabled:cursor-not-allowed disabled:bg-white/25 disabled:text-white/60">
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
