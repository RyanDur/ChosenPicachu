import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {actions, reducers, store, Store} from '@components/store';
import {ColumnWidths, shares} from './shares';
import {PixelSizes, Survey, TableBox} from './survey';

export type HeaderSize = {readonly width: number; readonly padded: number; readonly borders: number};

export type Control = 'sort' | 'resize';

export type Measures = {
  readonly headers: Readonly<Record<string, HeaderSize>>;
  readonly controls: Readonly<Record<string, Readonly<Partial<Record<Control, number>>>>>;
  readonly rowHeaders: Readonly<Record<string, number>>;
  readonly rowGrips: Readonly<Record<string, number>>;
};

export type ReportedMeasures = Measures & {readonly rowHeights: PixelSizes; readonly table: TableBox};

export type MeasureAction =
  | {readonly type: 'headerMeasured'; readonly column: string; readonly size: HeaderSize}
  | {readonly type: 'controlMeasured'; readonly column: string; readonly control: Control; readonly width: number}
  | {
    readonly type: 'rowHeaderMeasured'; readonly column: string; readonly row: string;
    readonly paddingBefore: number; readonly height: number;
  }
  | {readonly type: 'rowGripMeasured'; readonly column: string; readonly width: number}
  | {readonly type: 'tableMeasured'; readonly box: TableBox};

export type MeasuresStore = Store<ReportedMeasures, MeasureAction>;

const none: ReportedMeasures = {
  headers: {}, controls: {}, rowHeaders: {}, rowGrips: {}, rowHeights: {}, table: {left: 0, top: 0, width: 0, height: 0}
};

const action = actions.creatorsOf<MeasureAction>();

const reduce = reducers.from<ReportedMeasures, MeasureAction>({
  headerMeasured: (measures, {column, size}): ReportedMeasures =>
    ({...measures, headers: {...measures.headers, [column]: size}}),
  controlMeasured: (measures, {column, control, width}): ReportedMeasures =>
    ({...measures, controls: {...measures.controls, [column]: {...measures.controls[column], [control]: width}}}),
  rowHeaderMeasured: (measures, {column, row, paddingBefore, height}): ReportedMeasures => ({
    ...measures,
    rowHeaders: {...measures.rowHeaders, [column]: paddingBefore},
    rowHeights: {...measures.rowHeights, [row]: height}
  }),
  rowGripMeasured: (measures, {column, width}): ReportedMeasures =>
    ({...measures, rowGrips: {...measures.rowGrips, [column]: width}}),
  tableMeasured: (measures, {box}): ReportedMeasures => ({...measures, table: box})
});

const reportedBy = ({headers}: Measures) => (column: string): boolean =>
  maybe(headers[column]).map(({width}) => width > 0).orElse(false);

const complete = (measures: Measures, order: readonly string[]): Maybe<Measures> =>
  order.every(reportedBy(measures)) ? some(measures) : nothing();

const headerWidth = ({headers}: Measures, column: string): number =>
  maybe(headers[column]).map(({width}) => width).orElse(0);

const columnWidths = (measures: Measures, order: readonly string[]): PixelSizes =>
  Object.fromEntries(order.map(column => [column, headerWidth(measures, column)]));

const rowHeights = ({rowHeights: reported}: ReportedMeasures, standing: readonly string[]): PixelSizes =>
  Object.fromEntries(standing.map(row => [row, maybe(reported[row]).orElse(0)]));

const surveyed = (measures: ReportedMeasures, order: readonly string[], standing: readonly string[]): Survey => ({
  ...measures.table,
  columnWidths: columnWidths(measures, order),
  rowHeights: rowHeights(measures, standing)
});

const totalWidth = (measures: Measures, order: readonly string[]): number =>
  order.reduce((sum, column) => sum + headerWidth(measures, column), 0);

const tableWidth = (measures: Measures, order: readonly string[]): Maybe<number> =>
  complete(measures, order).map(whole => totalWidth(whole, order));

const widths = (measures: Measures, order: readonly string[]): Maybe<ColumnWidths> =>
  complete(measures, order).map(whole => order.reduce<ColumnWidths>((measured, column) =>
    ({...measured, [column]: headerWidth(whole, column) / (totalWidth(whole, order) || 1) * 100}), {}));

const controlsWidth = ({controls}: Measures, column: string): number =>
  Object.values(maybe(controls[column]).orElse({})).reduce((sum, width) => sum + width, 0);

const roomForRowGrip = ({rowHeaders, rowGrips}: Measures, column: string): number =>
  maybe(rowGrips[column]).map(width => width + maybe(rowHeaders[column]).orElse(0)).orElse(0);

const roomForButtons = (measures: Measures, column: string): number =>
  Math.max(controlsWidth(measures, column), roomForRowGrip(measures, column));

const floors = (measures: Measures, order: readonly string[]): Maybe<ColumnWidths> =>
  complete(measures, order).map(whole => order.reduce<ColumnWidths>((measured, column) => ({
    ...measured,
    [column]: maybe(whole.headers[column])
      .map(({padded, borders}) => shares.floorShare({
        buttonsWidth: roomForButtons(whole, column) + borders,
        paddedWidth: padded
      }, totalWidth(whole, order)))
      .orElse(0)
  }), {}));

type SharesAndFloors = {readonly widths: ColumnWidths; readonly floors: ColumnWidths};

const sharesAndFloors = (measures: Measures, order: readonly string[]): Maybe<SharesAndFloors> =>
  widths(measures, order).mBind(shareWidths =>
    floors(measures, order).map(columnFloors => ({widths: shareWidths, floors: columnFloors})));

export const measures = {
  none,
  reduce,
  store: (): MeasuresStore => store({slice: {initial: none, reduce}}),
  ofHeader: action('headerMeasured'),
  ofControl: action('controlMeasured'),
  ofRowHeader: action('rowHeaderMeasured'),
  ofRowGrip: action('rowGripMeasured'),
  ofTable: action('tableMeasured'),
  columnWidths,
  rowHeights,
  surveyed,
  tableWidth,
  widths,
  sharesAndFloors,
  floors
};
