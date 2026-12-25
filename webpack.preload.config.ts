import type { Compiler, Configuration } from 'webpack';
import { rendererConfig } from './webpack.renderer.config';

const HOT_RELOAD_CLIENT = /webpack-dev-server[\\/]client|webpack[\\/]hot[\\/]/;
const EMPTY_MODULE = 'data:text/javascript,';

// The dev server adds its hot reload client to every bundle. In the preload it asks for the `events` module, which the
// Electron sandbox refuses: the bridge never loads and the app opens as a blank screen. The page has its own client.
const withoutHotReloadClient = {
  apply: (compiler: Compiler) =>
    new compiler.webpack.NormalModuleReplacementPlugin(HOT_RELOAD_CLIENT, EMPTY_MODULE).apply(compiler),
};

export const preloadConfig: Configuration = {
  ...rendererConfig,
  plugins: [withoutHotReloadClient],
};
