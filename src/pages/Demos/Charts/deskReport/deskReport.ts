import {actions, reducers} from '@components/store';

export type DeskReport = {readonly said: string; readonly onDesk: string; readonly seenOn: string};

type Reported = {readonly type: 'reported'; readonly words: string; readonly onDesk: string};
type Seen = {readonly type: 'seen'; readonly desk: string};
type DeskReportChange = Reported | Seen;

const quiet = (desk: string): DeskReport => ({said: '', onDesk: desk, seenOn: desk});

const reduce = reducers.from<DeskReport, DeskReportChange>({
  reported: (report, {words, onDesk}): DeskReport => ({...report, said: words, onDesk}),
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
