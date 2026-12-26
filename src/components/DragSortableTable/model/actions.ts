import {actions} from '@components/store';
import {Maybe} from '@ryandur/sand';
import {Direction} from './sorting';
import {ColumnWidths, Grip} from './shares';
import {Carry, ColumnShove, PointerAt, RowShove, Settling} from './table-state';
import {Moving} from './travel';
import {PixelSizes} from './survey';
import {Grab} from './lift';

import {Landing} from './report';

export type TableAction =
  | {readonly type: 'measured'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'awoken'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'widthsGiven'; readonly widths: ColumnWidths; readonly floors: ColumnWidths}
  | {readonly type: 'floorsMeasured'; readonly floors: ColumnWidths}
  | {readonly type: 'sharesAsked'}
  | {readonly type: 'widthsForgotten'}
  | {readonly type: 'tradedBy'; readonly column: string; readonly neighbor: string; readonly delta: number}
  | {readonly type: 'gripped'; readonly column: string; readonly grip: Grip; readonly pointerId: number}
  | {readonly type: 'handleDragged'; readonly column: string; readonly neighbor: string; readonly pointerAt: PointerAt}
  | {readonly type: 'lifted'; readonly carry: Carry; readonly grab: Grab}
  | {readonly type: 'drifted'; readonly moving: Moving}
  | {readonly type: 'released'}
  | {readonly type: 'arrowLifted'; readonly column: string}
  | {readonly type: 'handleLeft'; readonly column: string}
  | {readonly type: 'handleReleased'; readonly column: string; readonly pointerId: number}
  | {readonly type: 'dropped'; readonly carry: Carry; readonly from: Settling; readonly landing: Landing}
  | {readonly type: 'unsettled'; readonly carry: Carry; readonly from: Settling}
  | {readonly type: 'settled'; readonly carry: Carry}
  | {readonly type: 'shovedColumns'; readonly names: readonly string[]; readonly shove: ColumnShove}
  | {readonly type: 'shovedRows'; readonly keys: readonly string[]; readonly shove: RowShove}
  | {readonly type: 'columnMovedBeside'; readonly name: string; readonly neighbor: string; readonly widths: PixelSizes; readonly order: readonly string[]}
  | {readonly type: 'columnWalkedTo'; readonly name: string; readonly to: number; readonly widths: PixelSizes; readonly order: readonly string[]}
  | {readonly type: 'rowMovedBeside'; readonly row: string; readonly label: string; readonly neighbor: string; readonly heights: PixelSizes; readonly standing: readonly string[]}
  | {readonly type: 'rowWalkedTo'; readonly row: string; readonly label: string; readonly to: number; readonly heights: PixelSizes; readonly standing: readonly string[]}
  | {readonly type: 'sortChosen'; readonly column: string; readonly direction: Maybe<Direction>};

type Action = TableAction;

export type Foreign = {readonly type: string};

const actionTypes: Record<Action['type'], true> = {
  measured: true,
  awoken: true,
  widthsGiven: true,
  floorsMeasured: true,
  sharesAsked: true,
  widthsForgotten: true,
  tradedBy: true,
  gripped: true,
  handleDragged: true,
  lifted: true,
  drifted: true,
  released: true,
  arrowLifted: true,
  handleLeft: true,
  handleReleased: true,
  dropped: true,
  unsettled: true,
  settled: true,
  shovedColumns: true,
  shovedRows: true,
  columnMovedBeside: true,
  columnWalkedTo: true,
  rowMovedBeside: true,
  rowWalkedTo: true,
  sortChosen: true
};

const recognizes = (foreign: Foreign): foreign is TableAction => foreign.type in actionTypes;

const action = actions.creatorsOf<TableAction>();

const measured = action('measured');
const awoken = action('awoken');
const widthsGiven = action('widthsGiven');
const floorsMeasured = action('floorsMeasured');
const sharesAsked = action('sharesAsked');
const widthsForgotten = action('widthsForgotten');
const tradedBy = action('tradedBy');
const gripped = action('gripped');
const handleDragged = action('handleDragged');
const lifted = action('lifted');
const drifted = ({clientX, clientY}: Moving) => action('drifted')({moving: {clientX, clientY}});
const released = action('released');
const arrowLifted = action('arrowLifted');
const handleLeft = action('handleLeft');
const handleReleased = action('handleReleased');
const dropped = action('dropped');
const unsettled = action('unsettled');
const settled = action('settled');
const shovedColumns = action('shovedColumns');
const shovedRows = action('shovedRows');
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
  sharesAsked,
  widthsForgotten,
  tradedBy,
  gripped,
  handleDragged,
  lifted,
  drifted,
  released,
  arrowLifted,
  handleLeft,
  handleReleased,
  dropped,
  unsettled,
  settled,
  shovedColumns,
  shovedRows,
  columnMovedBeside,
  columnWalkedTo,
  rowMovedBeside,
  rowWalkedTo,
  sortChosen
};
