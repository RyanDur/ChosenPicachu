import {actions} from '@components/store';
import {Maybe} from '@ryandur/sand';
import {GripPointer} from './columnResizes';
import {CellOffset} from './cellOffset';
import {Carry} from './drags';
import {Direction} from './sorting';
import {ColumnWidths, Grip} from './shares';
import {PointerPosition} from './travel';
import {PixelSizes} from './survey';
import {Grab} from './pointerLift';
import {Landing} from './report';

export type TableAction =
  | {readonly type: 'measured'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'awoken'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'widthsGiven'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'floorsMeasured'; readonly floors: ColumnWidths}
  | {readonly type: 'widthsForgotten'}
  | {readonly type: 'tradedBy'; readonly column: string; readonly neighbor: string; readonly delta: number}
  | {readonly type: 'gripped'; readonly column: string; readonly grip: Grip; readonly pointerId: number}
  | {readonly type: 'handleDragged'; readonly column: string; readonly neighbor: string; readonly pointer: GripPointer}
  | {readonly type: 'lifted'; readonly carry: Carry; readonly grab: Grab}
  | {readonly type: 'drifted'; readonly position: PointerPosition}
  | {readonly type: 'released'}
  | {readonly type: 'arrowLifted'; readonly column: string}
  | {readonly type: 'handleBlurred'; readonly column: string}
  | {readonly type: 'handleReleased'; readonly column: string; readonly pointerId: number}
  | {readonly type: 'dropped'; readonly carry: Carry; readonly from: CellOffset; readonly landing: Landing}
  | {readonly type: 'settled'; readonly carry: Carry}
  | {readonly type: 'columnMovedBeside'; readonly name: string; readonly neighbor: string; readonly widths: PixelSizes; readonly order: readonly string[]}
  | {readonly type: 'columnWalkedTo'; readonly name: string; readonly to: number; readonly widths: PixelSizes; readonly order: readonly string[]}
  | {readonly type: 'rowMovedBeside'; readonly row: string; readonly label: string; readonly neighbor: string; readonly heights: PixelSizes; readonly standing: readonly string[]}
  | {readonly type: 'rowWalkedTo'; readonly row: string; readonly label: string; readonly to: number; readonly heights: PixelSizes; readonly standing: readonly string[]}
  | {readonly type: 'sortChosen'; readonly column: string; readonly direction: Maybe<Direction>};

type Action = TableAction;

export type ForeignAction = {readonly type: string};

const actionTypes: Record<Action['type'], true> = {
  measured: true,
  awoken: true,
  widthsGiven: true,
  floorsMeasured: true,
  widthsForgotten: true,
  tradedBy: true,
  gripped: true,
  handleDragged: true,
  lifted: true,
  drifted: true,
  released: true,
  arrowLifted: true,
  handleBlurred: true,
  handleReleased: true,
  dropped: true,
  settled: true,
  columnMovedBeside: true,
  columnWalkedTo: true,
  rowMovedBeside: true,
  rowWalkedTo: true,
  sortChosen: true
};

const recognizes = (foreign: ForeignAction): foreign is TableAction => foreign.type in actionTypes;

const action = actions.creatorsOf<TableAction>();

const measured = action('measured');
const awoken = action('awoken');
const widthsGiven = action('widthsGiven');
const floorsMeasured = action('floorsMeasured');
const widthsForgotten = action('widthsForgotten');
const tradedBy = action('tradedBy');
const gripped = action('gripped');
const handleDragged = action('handleDragged');
const lifted = action('lifted');
const drifted = ({clientX, clientY}: PointerPosition) => action('drifted')({position: {clientX, clientY}});
const released = action('released');
const arrowLifted = action('arrowLifted');
const handleBlurred = action('handleBlurred');
const handleReleased = action('handleReleased');
const dropped = action('dropped');
const settled = action('settled');
const columnMovedBeside = action('columnMovedBeside');
const columnWalkedTo = action('columnWalkedTo');
const rowMovedBeside = action('rowMovedBeside');
const rowWalkedTo = action('rowWalkedTo');
const sortChosen = action('sortChosen');

export const tableActions = {
  recognizes,
  measured,
  awoken,
  widthsGiven,
  floorsMeasured,
  widthsForgotten,
  tradedBy,
  gripped,
  handleDragged,
  lifted,
  drifted,
  released,
  arrowLifted,
  handleBlurred,
  handleReleased,
  dropped,
  settled,
  columnMovedBeside,
  columnWalkedTo,
  rowMovedBeside,
  rowWalkedTo,
  sortChosen
};
