import path from 'path';

/**
 * Pasta base dos dados (assets, content, config, cache).
 * RETROSTATION_DATA_ANCHOR permite rodar o dev apontando para a biblioteca real
 * sem precisar estar com o terminal dentro dela.
 */
export const getLocalRunNode = () => process.env.RETROSTATION_DATA_ANCHOR || process.cwd();

/** Pasta dos arquivos estáticos do app (workers, initialSetup). */
export const getStaticDir = () => process.env.RETROSTATION_STATIC_DIR || path.join(process.cwd(), 'static');
