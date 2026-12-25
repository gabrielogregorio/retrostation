import path from 'path';

/**
 * Pasta base dos dados (assets, content, config, cache).
 * RETROSTATION_DATA_ANCHOR permite rodar o dev apontando para a biblioteca real
 * sem precisar estar com o terminal dentro dela.
 */
export const getLocalRunNode = () => process.env.RETROSTATION_DATA_ANCHOR || process.cwd();

/** Pasta dos arquivos estáticos do app (workers, initialSetup). */
export const getStaticDir = () => process.env.RETROSTATION_STATIC_DIR || path.join(process.cwd(), 'static');

/** Every path the app keeps is relative to the library, never to the folder the app was started from. */
export const resolveFromLibrary = (relativePath: string) => path.resolve(getLocalRunNode(), relativePath);

/** A runner inside the library gets its full path. A system command, such as flatpak, stays as it is. */
export const resolveRunnerExecutable = (executable: string) =>
  executable.startsWith('.') ? resolveFromLibrary(executable) : executable;
