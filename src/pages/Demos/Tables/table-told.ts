import {is, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {Carry, ColumnWidths, Survey, TableState, tableReports} from '@components/DragSortableTable/model';

export type Axis = Carry['axis'];

export type GrabMeasure = {readonly axis: Axis; readonly left: number; readonly widths: readonly number[]};

export type ColumnShare = {readonly column: string; readonly share: number};

export type TableTold = {
  readonly arrangement: readonly string[];
  readonly shares?: readonly ColumnShare[];
  readonly measured?: GrabMeasure;
  readonly report?: string;
};

type Told = {readonly type: 'tableTold'; readonly told: TableTold};

const measureOf = (axis: Axis, {left, columnWidths}: Survey): GrabMeasure =>
  ({axis, left, widths: Object.values(columnWidths)});

const sharesOf = (arrangement: readonly string[], widths: ColumnWidths): readonly ColumnShare[] =>
  arrangement.flatMap(column => maybe(widths[column]).map(share => [{column, share}]).orElse([]));

const of = (arrangement: readonly string[], {drag, report, widths}: TableState): TableTold => ({
  arrangement,
  ...maybe(widths).map(held => ({shares: sharesOf(arrangement, held)})).orElse({}),
  ...maybe(drag).map(({axis, survey}) => ({measured: measureOf(axis, survey)})).orElse({}),
  ...maybe(report).map(said => ({report: tableReports.move(said)})).orElse({})
});

const measured = ({left, widths}: GrabMeasure): string =>
  `the table starts ${Math.round(left)}px from the left, and its columns are ${
    widths.map(width => Math.round(width)).join(', ')}px wide. Nothing has been measured since.`;

const percent = (share: number): string => `${Math.round(share * 100) / 100}%`;

const sharesWorded = (shares: readonly ColumnShare[]): string =>
  `${shares.map(({column, share}) => `${column} ${percent(share)}`).join(', ')}. They add up to ${
    Math.round(shares.reduce((whole, {share}) => whole + share, 0))}%.`;

const said = (told: TableTold) => ({
  sharesOr: (nothingYet: string): string => maybe(told.shares).map(sharesWorded).orElse(nothingYet),
  measuredOr: <NothingYet>(nothingYet: NothingYet, axes: readonly Axis[]): string | NothingYet =>
    maybe(told.measured).mBind(measure => axes.includes(measure.axis) ? some(measure) : nothing())
      .map<string | NothingYet>(measured).orElse(nothingYet),
  reportOr: (nothingYet: string): string => maybe(told.report).orElse(nothingYet)
});

const isNumber = (value: unknown): value is number => typeof value === 'number';
const isString = (value: unknown): value is string => typeof value === 'string';
const isObject = (value: unknown): value is object => typeof value === 'object' && is(value);

const isAxis = (value: unknown): value is Axis => value === 'column' || value === 'row';

const measureIn = (value: unknown): Maybe<GrabMeasure> =>
  isObject(value) && 'axis' in value && isAxis(value.axis) && 'left' in value && isNumber(value.left)
  && 'widths' in value && Array.isArray(value.widths) && value.widths.every(isNumber)
    ? some({axis: value.axis, left: value.left, widths: value.widths.filter(isNumber)})
    : nothing();

const isColumnShare = (value: unknown): value is ColumnShare =>
  isObject(value) && 'column' in value && isString(value.column) && 'share' in value && isNumber(value.share);

const sharesIn = (value: unknown): Maybe<readonly ColumnShare[]> =>
  Array.isArray(value) && value.every(isColumnShare) ? some(value.filter(isColumnShare)) : nothing();

const toldIn = (value: object): Maybe<TableTold> =>
  'arrangement' in value && Array.isArray(value.arrangement) && value.arrangement.every(isString)
    ? some({
      arrangement: value.arrangement.filter(isString),
      ...('shares' in value ? sharesIn(value.shares).map(shares => ({shares})).orElse({}) : {}),
      ...('measured' in value ? measureIn(value.measured).map(measure => ({measured: measure})).orElse({}) : {}),
      ...('report' in value && isString(value.report) ? {report: value.report} : {})
    })
    : nothing();

const heard = (data: unknown): Maybe<TableTold> =>
  isObject(data) && 'type' in data && data.type === 'tableTold' && 'told' in data && isObject(data.told)
    ? toldIn(data.told)
    : nothing();

const telling = (told: TableTold): Told => ({type: 'tableTold', told});

export const tableTold = {of, measured, said, heard, telling};
