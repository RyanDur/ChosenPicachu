import {Origin} from '../ReaderSettings';

export type Copy = {
  kind: 'list';
  readout: (origin: Origin) => string;
  origin: Record<Origin, string>;
};
