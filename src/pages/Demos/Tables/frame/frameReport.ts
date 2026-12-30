import {maybe, Maybe} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {TableFacts, RowsFacts} from '../tableFacts';
import {TradesReport, tradesReport} from '../tradesReport';
import {PressedNumber} from '../pressedNumber';
import {FrameReportChange} from './frameReportChange';

type FramedTableState =
  | {readonly type: 'standingIn'}
  | {readonly type: 'stood'}
  | {readonly type: 'told'; readonly facts: TableFacts};

type FrameLoad = {readonly framed: Window};

export type FrameReport = {
  readonly table: FramedTableState;
  readonly rows?: RowsFacts;
  readonly trades?: TradesReport;
  readonly said?: string;
  readonly held?: PressedNumber;
  readonly load?: FrameLoad;
};

const initial: FrameReport = {table: {type: 'standingIn'}};

const reduce = reducers.from<FrameReport, FrameReportChange>({
  stood: (report): FrameReport => unions.caseOf(report.table, {
    standingIn: (): FrameReport => ({...report, table: {type: 'stood'}}),
    stood: (): FrameReport => report,
    told: (): FrameReport => report
  }),
  told: (report, {facts}): FrameReport => ({...report, table: {type: 'told', facts}}),
  rowsTold: (report, {facts}): FrameReport => ({...report, rows: facts}),
  tradesHeld: (report, {trades}): FrameReport => ({...report, trades}),
  numberSaid: (report, {said}): FrameReport => ({...report, said}),
  numberHeld: (report, {held}): FrameReport => ({...report, held}),
  loaded: (report, {framed}): FrameReport => ({table: report.table, load: {framed}})
});

const hasStood = ({table}: FrameReport): boolean => unions.caseOf(table, {
  standingIn: (): boolean => false,
  stood: (): boolean => true,
  told: (): boolean => true
});

const tableFactsIn = ({table}: FrameReport): Maybe<TableFacts> =>
  unions.someCaseOf(table, {told: ({facts}): TableFacts => facts});

const rowsFactsIn = ({rows}: FrameReport): Maybe<RowsFacts> => maybe(rows);

const tradesIn = ({trades}: FrameReport): TradesReport => maybe(trades).orElse(tradesReport.noneYet);

const saidIn = ({said}: FrameReport): Maybe<string> => maybe(said);

const numberHeldIn = ({held}: FrameReport): Maybe<PressedNumber> => maybe(held);

type FrameReportModule = {
  initial: FrameReport;
  reduce: (report: FrameReport, change: FrameReportChange) => FrameReport;
  hasStood: (report: FrameReport) => boolean;
  tableFactsIn: (report: FrameReport) => Maybe<TableFacts>;
  rowsFactsIn: (report: FrameReport) => Maybe<RowsFacts>;
  tradesIn: (report: FrameReport) => TradesReport;
  saidIn: (report: FrameReport) => Maybe<string>;
  numberHeldIn: (report: FrameReport) => Maybe<PressedNumber>;
};

export const frameReport: FrameReportModule = {
  initial, reduce, hasStood, tableFactsIn, rowsFactsIn, tradesIn, saidIn, numberHeldIn
};
