import {is, maybe, Maybe, nothing, some} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import {Carry, ColumnWidths, Drag, survey, TableState, tableReports} from '@components/DragSortableTable/model';
import {unions} from '@components/unions';

export type Axis = Carry['type'];

type ColumnsMeasure = {readonly type: 'column'; readonly left: number; readonly widths: readonly number[]};

type RowsMeasure = {readonly type: 'row'; readonly top: number; readonly heights: readonly number[]};

export type GrabMeasure = ColumnsMeasure | RowsMeasure;

export type ColumnShare = {readonly column: string; readonly share: number};

export type TableFacts = {
  readonly arrangement: readonly string[];
  readonly shares?: readonly ColumnShare[];
  readonly measured?: GrabMeasure;
  readonly report?: string;
};

type TableFactsPosted = {readonly type: 'tableFacts'; readonly facts: TableFacts};

const measureOf = (drag: Drag): GrabMeasure => unions.caseOf(drag, {
  column: ({type, survey: {left, columnWidths}}): GrabMeasure => ({type, left, widths: Object.values(columnWidths)}),
  row: ({type, survey: surveyed}): GrabMeasure =>
    ({type, top: survey.rowsTop(surveyed), heights: Object.values(surveyed.rowHeights)})
});

const sharesOf = (arrangement: readonly string[], widths: ColumnWidths): readonly ColumnShare[] =>
  maybes.valuesIn(arrangement.map(column => maybe(widths[column]).map(share => ({column, share}))));

const of = (arrangement: readonly string[], {drag, report, widths}: TableState): TableFacts => ({
  arrangement,
  ...maybe(widths).map(held => ({shares: sharesOf(arrangement, held)})).orElse({}),
  ...maybe(drag).map(held => ({measured: measureOf(held)})).orElse({}),
  ...maybe(report).map(said => ({report: tableReports.move(said)})).orElse({})
});

const inWholePixels = (sizes: readonly number[]): string => sizes.map(size => Math.round(size)).join(', ');

const measured = (measure: GrabMeasure): string => unions.caseOf(measure, {
  column: ({left, widths}): string => `the table starts ${Math.round(left)}px from the left, and its columns are ${
    inWholePixels(widths)}px wide. The drag takes no more measurements.`,
  row: ({top, heights}): string => `the rows start ${Math.round(top)}px from the top, and they are ${
    inWholePixels(heights)}px tall. The drag takes no more measurements.`
});

const percent = (share: number): string => `${Math.round(share * 100) / 100}%`;

const sharesWorded = (shares: readonly ColumnShare[]): string =>
  `${shares.map(({column, share}) => `${column} ${percent(share)}`).join(', ')}. They add up to ${
    Math.round(shares.reduce((whole, {share}) => whole + share, 0))}%.`;

const said = (facts: TableFacts) => ({
  sharesOr: (nothingYet: string): string => maybe(facts.shares).map(sharesWorded).orElse(nothingYet),
  measuredOr: (nothingYet: string, axes: readonly Axis[]): string =>
    maybe(facts.measured).mBind(measure => axes.includes(measure.type) ? some(measure) : nothing())
      .map(measured).orElse(nothingYet),
  reportOr: (nothingYet: string): string => maybe(facts.report).orElse(nothingYet)
});

const isNumber = (value: unknown): value is number => typeof value === 'number';
const isString = (value: unknown): value is string => typeof value === 'string';
const isObject = (value: unknown): value is object => typeof value === 'object' && is(value);

const areNumbers = (value: unknown): value is readonly number[] => Array.isArray(value) && value.every(isNumber);

const isColumnsMeasure = (value: object): value is ColumnsMeasure =>
  'type' in value && value.type === 'column' && 'left' in value && isNumber(value.left)
  && 'widths' in value && areNumbers(value.widths);

const isRowsMeasure = (value: object): value is RowsMeasure =>
  'type' in value && value.type === 'row' && 'top' in value && isNumber(value.top)
  && 'heights' in value && areNumbers(value.heights);

const onlyItsOwn = (measure: GrabMeasure): GrabMeasure => unions.caseOf(measure, {
  column: ({type, left, widths}): GrabMeasure => ({type, left, widths}),
  row: ({type, top, heights}): GrabMeasure => ({type, top, heights})
});

const measureIn = (value: unknown): Maybe<GrabMeasure> =>
  isObject(value) && (isColumnsMeasure(value) || isRowsMeasure(value)) ? some(onlyItsOwn(value)) : nothing();

const isColumnShare = (value: unknown): value is ColumnShare =>
  isObject(value) && 'column' in value && isString(value.column) && 'share' in value && isNumber(value.share);

const sharesIn = (value: unknown): Maybe<readonly ColumnShare[]> =>
  Array.isArray(value) && value.every(isColumnShare) ? some(value.filter(isColumnShare)) : nothing();

const factsIn = (value: object): Maybe<TableFacts> =>
  'arrangement' in value && Array.isArray(value.arrangement) && value.arrangement.every(isString)
    ? some({
      arrangement: value.arrangement.filter(isString),
      ...('shares' in value ? sharesIn(value.shares).map(shares => ({shares})).orElse({}) : {}),
      ...('measured' in value ? measureIn(value.measured).map(measure => ({measured: measure})).orElse({}) : {}),
      ...('report' in value && isString(value.report) ? {report: value.report} : {})
    })
    : nothing();

const heard = (data: unknown): Maybe<TableFacts> =>
  isObject(data) && 'type' in data && data.type === 'tableFacts' && 'facts' in data && isObject(data.facts)
    ? factsIn(data.facts)
    : nothing();

const telling = (facts: TableFacts): TableFactsPosted => ({type: 'tableFacts', facts});

export const tableFacts = {of, measured, said, heard, telling};
