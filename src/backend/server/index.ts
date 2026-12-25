import path from 'path';
import express from 'express';
import { PATH_ASSETS_FOLDER } from '@/config/index';
import { getLocalRunNode, getStaticDir } from '@/backend/utils';

// Loopback only: the rest of the network has no reason to read the assets.
const LOOPBACK_ADDRESS = '127.0.0.1';

type Props = {
  port: number;
  /** recebe a porta em que o servidor realmente subiu */
  serverIsStarted: (actualPort: number) => void;
};

export const startStaticFilesServer = ({ port, serverIsStarted }: Props) => {
  const server = express();

  const publicPath = path.join(getLocalRunNode(), PATH_ASSETS_FOLDER);
  const staticPath = getStaticDir();
  console.log('SERVER: PUBLIC PATH', publicPath);
  console.log('SERVER: STATIC PATH', staticPath);

  server.use('/assets', express.static(publicPath));
  server.use('/static', express.static(staticPath));

  const listenOn = (desiredPort: number) => {
    const listener = server.listen(desiredPort, LOOPBACK_ADDRESS, () => {
      const address = listener.address();
      const actualPort = typeof address === 'object' && address ? address.port : desiredPort;

      console.log(`SERVER: Running in http://${LOOPBACK_ADDRESS}:${actualPort}`);
      serverIsStarted(actualPort);
    });

    // Porta ocupada nao pode mais matar o processo principal: sobe numa porta
    // livre qualquer (0 = o sistema escolhe) e o renderer recebe qual foi.
    listener.on('error', (error: Error & { code?: string }) => {
      if (error.code === 'EADDRINUSE' && desiredPort !== 0) {
        console.warn(`SERVER: porta ${desiredPort} ocupada, subindo em porta livre`);
        listenOn(0);
        return;
      }

      console.error('SERVER: falha ao subir', error);
    });
  };

  listenOn(port);
};
