import {Minute} from './the-past';

export const minuteLook: Record<Minute['kind'], string> = {
  'fetched': 'hairline-outline',
  'live': 'hairline-outline inverse-filled',
  'fetched, dropped': 'ink-dashed-outline'
};
