import {join} from 'node:path';

const root = join(import.meta.dirname, '..', '..');

export const repository = {root, src: join(root, 'src')};
