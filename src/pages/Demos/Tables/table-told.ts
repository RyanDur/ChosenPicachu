import {is, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {Survey, TableState, tableReports} from '@components/DragSortableTable/model';

export type GrabMeasure = {readonly left: number; readonly widths: readonly number[]};

export type TableTold = {
  readonly arrangement: readonly string[];
  readonly measured?: GrabMeasure;
  readonly report?: string;
};

type Told = {readonly type: 'tableTold'; readonly told: TableTold};

const measureOf = ({left, columnWidths}: Survey): GrabMeasure => ({left, widths: Object.values(columnWidths)});

const of = (arrangement: readonly string[], {drag, report}: TableState): TableTold => ({
  arrangement,
  ...maybe(drag).map(({survey}) => ({measured: measureOf(survey)})).orElse({}),
  ...maybe(report).map(said => ({report: tableReports.move(said)})).orElse({})
});

const measured = ({left, widths}: GrabMeasure): string =>
  `the table starts ${Math.round(left)}px from the left, and its columns are ${
    widths.map(width => Math.round(width)).join(', ')}px wide. Nothing has been measured since.`;

const said = (told: TableTold) => ({
  measuredOr: <NothingYet>(nothingYet: NothingYet): string | NothingYet =>
    maybe(told.measured).map<string | NothingYet>(measured).orElse(nothingYet),
  reportOr: (nothingYet: string): string => maybe(told.report).orElse(nothingYet)
});

const isNumber = (value: unknown): value is number => typeof value === 'number';
const isString = (value: unknown): value is string => typeof value === 'string';
const isObject = (value: unknown): value is object => typeof value === 'object' && is(value);

const measureIn = (value: unknown): Maybe<GrabMeasure> =>
  isObject(value) && 'left' in value && isNumber(value.left)
  && 'widths' in value && Array.isArray(value.widths) && value.widths.every(isNumber)
    ? some({left: value.left, widths: value.widths.filter(isNumber)})
    : nothing();

const toldIn = (value: object): Maybe<TableTold> =>
  'arrangement' in value && Array.isArray(value.arrangement) && value.arrangement.every(isString)
    ? some({
      arrangement: value.arrangement.filter(isString),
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
