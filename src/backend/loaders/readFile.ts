import fs from 'fs';
import path from 'path';
import { getLocalRunNode } from '@/backend/utils';

/** Creates the file from the template when it is missing. A damaged file is kept as `.broken` and the template takes over. */
export function readFileUtil<T>(fileName: string, defaultTemplate: T): T {
  const filePath = path.join(getLocalRunNode(), fileName);

  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(defaultTemplate, null, 2));
  }

  const content = fs.readFileSync(filePath, { encoding: 'utf8' });

  try {
    return JSON.parse(content);
  } catch (error) {
    console.error(`Damaged JSON file, kept as ${filePath}.broken:`, error);
    fs.copyFileSync(filePath, `${filePath}.broken`);

    return defaultTemplate;
  }
}
