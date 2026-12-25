import { DEFAULT_API_PORT } from '@/config/index';

/** A porta vem do processo principal, porque ela pode mudar se a padrão estiver ocupada. */
const getApiPort = () => window.electron?.apiPort ?? DEFAULT_API_PORT;

export const resolveRelativePaths = (path: string) => `http://127.0.0.1:${getApiPort()}${encodeURI(path)}`;
