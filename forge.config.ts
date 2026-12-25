/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable global-require */
/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable no-await-in-loop */
import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { AutoUnpackNativesPlugin } from '@electron-forge/plugin-auto-unpack-natives';
import { WebpackPlugin } from '@electron-forge/plugin-webpack';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import path from 'path';
import fs from 'fs-extra';
import { mainConfig } from './webpack.main.config';
import { preloadConfig } from './webpack.preload.config';
import { rendererConfig } from './webpack.renderer.config';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    executableName: 'retrostation',
    name: 'retrostation',
  },
  rebuildConfig: {},
  makers: [new MakerSquirrel({}), new MakerZIP({}, ['darwin']), new MakerRpm({}), new MakerDeb({})],
  plugins: [
    new AutoUnpackNativesPlugin({}),
    new WebpackPlugin({
      // 3000 costuma estar ocupada por outros projetos em dev.
      // As envs permitem subir uma segunda instância sem colidir com a primeira.
      port: Number(process.env.RETROSTATION_DEV_PORT ?? 3010),
      loggerPort: Number(process.env.RETROSTATION_DEV_LOGGER_PORT ?? 9010),
      mainConfig,
      renderer: {
        config: rendererConfig,
        entryPoints: [
          {
            html: './src/frontend/index.html',
            js: './src/renderer.ts',
            name: 'main_window',
            preload: {
              js: './src/preload.ts',
              config: preloadConfig,
            },
          },
        ],
      },
    }),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

config.hooks = {
  async prePackage() {
    const outDir = path.resolve('./', 'out');
    if (fs.existsSync(outDir)) {
      await fs.remove(outDir);
      console.log(`clean outdir folder ${outDir}`);
    }
  },

  async postPackage() {
    const outDir = path.resolve('./out');
    const winSrc = path.join(outDir, 'retrostation-win32-x64');
    const linuxSrc = path.join(outDir, 'retrostation-linux-x64');
    const binDir = path.join(outDir, 'bin');

    // empacotar no Linux não pode mais quebrar procurando a pasta do Windows
    if (fs.existsSync(winSrc)) {
      console.log('rename retrostation-win32-x64 to out/bin');
      await fs.move(winSrc, binDir);
    } else if (fs.existsSync(linuxSrc)) {
      console.log('rename retrostation-linux-x64 to out/bin');
      await fs.move(linuxSrc, binDir);
    } else {
      console.warn('no packaged folder found (win32-x64 / linux-x64)');
      return;
    }

    console.log(`copy static to bin`);
    await fs.copy(path.resolve('./static'), path.join(binDir, 'static'));

    console.log('copy retrostation.bat to out');
    await fs.copy(path.resolve('./static/initialSetup/retrostation.bat'), path.join(outDir, 'retrostation.bat'));

    const launcherShPath = path.resolve('./static/initialSetup/retrostation.sh');
    if (fs.existsSync(launcherShPath)) {
      console.log('copy retrostation.sh to out');
      await fs.copy(launcherShPath, path.join(outDir, 'retrostation.sh'));
    }

    const localesPath = path.join(binDir, 'locales');

    if (fs.existsSync(localesPath)) {
      const keep = ['pt-BR.pak'];
      const allLocales = await fs.readdir(localesPath);

      for (const file of allLocales) {
        if (!keep.includes(file)) {
          await fs.remove(path.join(localesPath, file));
          console.log(`Locale deleted: ${file}`);
        }
      }
    }

    // o destino final deixa de ser fixo em '../': só copia se for pedido
    const buildTarget = process.env.RETROSTATION_BUILD_TARGET;

    if (buildTarget) {
      console.log(`MOVE BUILD TO BASE: ${buildTarget}`);
      await fs.copy(outDir, buildTarget);
    } else {
      console.log(`build kept at: ${outDir}`);
    }
  },
};

export default config;
