import {maybe} from '@ryandur/sand';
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

const unmeasured: Measures = {headers: {}, controls: {}, names: {}};

const action = actions.creatorsOf<MeasureAction>();

const reduce = reducers.from<Measures, MeasureAction>({
  headerMeasured: (measures, {column, size}): Measures =>
    ({...measures, headers: {...measures.headers, [column]: size}}),
  controlMeasured: (measures, {column, control, width}): Measures =>
    ({...measures, controls: {...measures.controls, [column]: {...measures.controls[column], [control]: width}}}),
  nameMeasured: (measures, {column, width}): Measures =>
    ({...measures, names: {...measures.names, [column]: width}})
});

const headerWidth = ({headers}: Measures, column: string): number =>
  maybe(headers[column]).map(({width}) => width).orElse(0);

const totalWidth = (measures: Measures, order: readonly string[]): number =>
  order.reduce((sum, column) => sum + headerWidth(measures, column), 0);

const widths = (measures: Measures, order: readonly string[]): ColumnWidths => {
  const total = totalWidth(measures, order);
  return order.reduce<ColumnWidths>((measured, column) =>
    ({...measured, [column]: headerWidth(measures, column) / (total || 1) * 100}), {});
};

const controlsWidth = ({controls}: Measures, column: string): number =>
  Object.values(maybe(controls[column]).orElse({})).reduce((sum, width) => sum + width, 0);

const floors = (measures: Measures, order: readonly string[]): ColumnWidths => {
  const total = totalWidth(measures, order);
  return order.reduce<ColumnWidths>((measured, column) => ({
    ...measured,
    [column]: maybe(measures.headers[column])
      .map(({padded, borders}) => shares.floorShare({
        controlsWidth: controlsWidth(measures, column) + borders,
        paddedWidth: padded,
        nameWidth: maybe(measures.names[column]).orElse(0)
      }, total))
      .orElse(0)
  }), {});
};

export const measures = {
  unmeasured,
  reduce,
  store: (): MeasuresStore => store({slice: {initial: unmeasured, reduce}}),
  headerMeasured: action('headerMeasured'),
  controlMeasured: action('controlMeasured'),
  nameMeasured: action('nameMeasured'),
  widths,
  floors
};
