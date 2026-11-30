import {Motion, Origin} from '@components/DragSortableTable';
import {Pace} from '../ReaderSettings';

export type Copy = {
  kind: 'list';
  readout: (pace: Pace, origin: Origin, motion: Motion) => string;
  pace: Record<Pace, string>;
  origin: Record<Origin, string>;
  motion: Record<Motion, string>;
};
