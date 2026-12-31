import {Maybe, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {ChartKind} from '../chartKinds';

export type DeskNews =
  | {readonly type: 'removed' | 'added'; readonly kind: ChartKind}
  | {readonly type: 'moved'; readonly kind: ChartKind; readonly landedAt: number; readonly outOf: number};

export type DeskReport = {readonly news: Maybe<DeskNews>; readonly onDesk: string; readonly seenOn: string};

type Reported = {readonly type: 'reported'; readonly news: DeskNews; readonly onDesk: string};
type Seen = {readonly type: 'seen'; readonly desk: string};
type DeskReportChange = Reported | Seen;

const quiet = (desk: string): DeskReport => ({news: nothing(), onDesk: desk, seenOn: desk});

const reduce = reducers.from<DeskReport, DeskReportChange>({
  reported: (report, {news, onDesk}): DeskReport => ({...report, news: some(news), onDesk}),
  seen: (report, {desk}): DeskReport => desk === report.onDesk ? {...report, seenOn: desk} : quiet(desk)
});

const change = actions.creatorsOf<DeskReportChange>();

export const deskReport = {
  quiet,
  reduce,
  reported: change('reported'),
  seen: change('seen'),
  behind: ({seenOn}: DeskReport, desk: string): boolean => seenOn !== desk
};
