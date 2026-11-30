import { cp } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');

await Promise.all([
  cp(resolve(root, 'images'), resolve(output, 'images'), { recursive: true }),
  cp(resolve(root, '_locales'), resolve(output, '_locales'), { recursive: true }),
  cp(resolve(root, 'res/sounds'), resolve(output, 'res/sounds'), { recursive: true }),
  cp(resolve(root, 'res/blinkers'), resolve(output, 'res/blinkers'), { recursive: true }),
]);
