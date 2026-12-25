import { FILE_PATH_GAMES_WITHOUT_IMAGE } from '@/config/index';
import { writeFileSafely } from '@/loaders/saveFile';
import { GamesType } from '@/types/all';

type GameToListType = Pick<GamesType, 'name' | 'folder'> & Partial<Pick<GamesType, 'image'>>;

/** One block per folder of games, with the name each missing image is expected to have. */
export const listGamesWithoutImage = (games: GameToListType[]) => {
  const namesByFolder = new Map<string, string[]>();

  games
    .filter((game) => !game.image)
    .forEach((game) => {
      const names = namesByFolder.get(game.folder) ?? [];
      names.push(game.name);
      namesByFolder.set(game.folder, names);
    });

  const total = [...namesByFolder.values()].reduce((sum, names) => sum + names.length, 0);
  const blocks = [...namesByFolder.entries()]
    .sort(([folderA], [folderB]) => folderA.localeCompare(folderB))
    .map(([folder, names]) => [`[${folder}] ${names.length}`, ...names.sort((a, b) => a.localeCompare(b))].join('\n'));

  const content = [`Games sem imagem: ${total}`, ...blocks].join('\n\n');

  return `${content}\n`;
};

export const saveGamesWithoutImage = (games: GameToListType[]) => {
  writeFileSafely(FILE_PATH_GAMES_WITHOUT_IMAGE, listGamesWithoutImage(games));
};
