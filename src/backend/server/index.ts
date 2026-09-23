import path from 'path';
import express from 'express';
import { PATH_ASSETS_FOLDER } from '@/config/index';
import { getLocalRunNode, getStaticDir } from '@/backend/utils';

export const startStaticFilesServer = ({ port, serverIsStarted }: { port: number; serverIsStarted: () => void }) => {
  const server = express();

  const publicPath = path.join(getLocalRunNode(), PATH_ASSETS_FOLDER);
  const staticPath = getStaticDir();
  console.log('SERVER: PUBLIC PATH', publicPath);
  console.log('SERVER: STATIC PATH', staticPath);

  server.use('/assets', express.static(publicPath));
  server.use('/static', express.static(staticPath));

  server.listen(port, () => {
    serverIsStarted();
    console.log(`SERVER: Running in http://localhost:${port}`);
  });
};
