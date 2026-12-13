import {unions} from '@components/unions';

export type DeskReport = {readonly said: string; readonly onDesk: string; readonly seenOn: string};

type Reported = {readonly type: 'reported'; readonly words: string; readonly onDesk: string};
type Seen = {readonly type: 'seen'; readonly desk: string};
type DeskReportChange = Reported | Seen;

const quiet = (desk: string): DeskReport => ({said: '', onDesk: desk, seenOn: desk});

const reduce = (report: DeskReport, change: DeskReportChange): DeskReport => unions.caseOf(change, 'type', {
  reported: ({words, onDesk}): DeskReport => ({...report, said: words, onDesk}),
  seen: ({desk}): DeskReport => desk === report.onDesk ? {...report, seenOn: desk} : quiet(desk)
});

export const deskReport = {
  quiet,
  reduce,
  reported: (words: string, onDesk: string): Reported => ({type: 'reported', words, onDesk}),
  seen: (desk: string): Seen => ({type: 'seen', desk}),
  behind: ({seenOn}: DeskReport, desk: string): boolean => seenOn !== desk
};
