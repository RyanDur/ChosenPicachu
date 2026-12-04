import {Minute} from './the-past';

export const minuteLook: Record<Minute['kind'], string> = {
  fetched: 'hairline-outline',
  live: 'hairline-outline inverse-filled',
  dropped: 'ink-dashed-outline'
};
