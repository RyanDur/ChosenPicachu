import {Motion, Origin} from '../ReaderSettings';

export type Copy = {
  kind: 'list';
  readout: (origin: Origin, motion: Motion) => string;
  origin: Record<Origin, string>;
  motion: Record<Motion, string>;
};
