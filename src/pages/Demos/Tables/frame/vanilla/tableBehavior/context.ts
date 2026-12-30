import {Grab, PointerPosition, RowNudge, Carry} from '@components/DragSortableTable/model';
import {MountedTable} from './mountedTable';

export type TableContext = MountedTable & {
  readonly lifted: (carry: Carry, grab: Grab) => void;
  readonly moved: (position: PointerPosition) => void;
  readonly dropped: () => void;
  readonly rowNudged: (row: string, nudge: RowNudge) => void;
  readonly rowMoved: (row: string, nudge: RowNudge) => void;
};
