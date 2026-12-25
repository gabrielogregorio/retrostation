import fs from 'fs';
import path from 'path';
import { getLocalRunNode } from '@/backend/utils';

/** Writes aside and renames, so a power cut or an unplugged USB stick never leaves half a file in place. */
export function writeFileSafely(relativePath: string, content: string) {
  const filePath = path.join(getLocalRunNode(), relativePath);
  const temporaryPath = `${filePath}.tmp`;

  try {
    fs.writeFileSync(temporaryPath, content, { flush: true });
    fs.renameSync(temporaryPath, filePath);
  } catch (error) {
    console.error('Could not save the file:', error);
  }
}

export function saveFile(relativePath: string, data: unknown) {
  writeFileSafely(relativePath, JSON.stringify(data, null, 2));
}
