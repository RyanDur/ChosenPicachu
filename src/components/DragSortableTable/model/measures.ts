import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {actions, reducers, store, Store} from '@components/store';
import {ColumnWidths, shares} from './shares';

export type HeaderSize = {readonly width: number; readonly padded: number; readonly borders: number};

export type Control = 'sort' | 'resize';

export type Measures = {
  readonly headers: Readonly<Record<string, HeaderSize>>;
  readonly controls: Readonly<Record<string, Readonly<Partial<Record<Control, number>>>>>;
  readonly names: Readonly<Record<string, number>>;
};

export type MeasureAction =
  | {readonly type: 'headerMeasured'; readonly column: string; readonly size: HeaderSize}
  | {readonly type: 'controlMeasured'; readonly column: string; readonly control: Control; readonly width: number}
  | {readonly type: 'nameMeasured'; readonly column: string; readonly width: number};

export type MeasuresStore = Store<Measures, MeasureAction>;

const none: Measures = {headers: {}, controls: {}, names: {}};

const action = actions.creatorsOf<MeasureAction>();

const reduce = reducers.from<Measures, MeasureAction>({
  headerMeasured: (measures, {column, size}): Measures =>
    ({...measures, headers: {...measures.headers, [column]: size}}),
  controlMeasured: (measures, {column, control, width}): Measures =>
    ({...measures, controls: {...measures.controls, [column]: {...measures.controls[column], [control]: width}}}),
  nameMeasured: (measures, {column, width}): Measures =>
    ({...measures, names: {...measures.names, [column]: width}})
});

const reportedBy = ({headers, names}: Measures) => (column: string): boolean =>
  maybe(headers[column]).map(({width}) => width > 0).orElse(false)
  && maybe(names[column]).map(() => true).orElse(false);

const complete = (measures: Measures, order: readonly string[]): Maybe<Measures> =>
  order.every(reportedBy(measures)) ? some(measures) : nothing();

const headerWidth = ({headers}: Measures, column: string): number =>
  maybe(headers[column]).map(({width}) => width).orElse(0);

const totalWidth = (measures: Measures, order: readonly string[]): number =>
  order.reduce((sum, column) => sum + headerWidth(measures, column), 0);

const tableWidth = (measures: Measures, order: readonly string[]): Maybe<number> =>
  complete(measures, order).map(whole => totalWidth(whole, order));

const widths = (measures: Measures, order: readonly string[]): Maybe<ColumnWidths> =>
  complete(measures, order).map(whole => order.reduce<ColumnWidths>((measured, column) =>
    ({...measured, [column]: headerWidth(whole, column) / (totalWidth(whole, order) || 1) * 100}), {}));

const controlsWidth = ({controls}: Measures, column: string): number =>
  Object.values(maybe(controls[column]).orElse({})).reduce((sum, width) => sum + width, 0);

const floors = (measures: Measures, order: readonly string[]): Maybe<ColumnWidths> =>
  complete(measures, order).map(whole => order.reduce<ColumnWidths>((measured, column) => ({
    ...measured,
    [column]: maybe(whole.headers[column])
      .map(({padded, borders}) => shares.floorShare({
        controlsWidth: controlsWidth(whole, column) + borders,
        paddedWidth: padded,
        nameWidth: maybe(whole.names[column]).orElse(0)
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
  ofName: action('nameMeasured'),
  tableWidth,
  widths,
  sharesAndFloors,
  floors
};
