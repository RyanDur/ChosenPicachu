import {unions} from '@components/unions';

export type DeskReport = {readonly said: string; readonly onDesk: string; readonly seenOn: string};

type Reported = {readonly type: 'reported'; readonly words: string; readonly onDesk: string};
type DeskSeen = {readonly type: 'deskSeen'; readonly desk: string};
type DeskReportChange = Reported | DeskSeen;

const quiet = (desk: string): DeskReport => ({said: '', onDesk: desk, seenOn: desk});

const reduce = (report: DeskReport, change: DeskReportChange): DeskReport => unions.caseOf(change, 'type', {
  reported: ({words, onDesk}): DeskReport => ({...report, said: words, onDesk}),
  deskSeen: ({desk}): DeskReport => desk === report.onDesk ? {...report, seenOn: desk} : quiet(desk)
});

export const deskReport = {
  quiet,
  reduce,
  reported: (words: string, onDesk: string): Reported => ({type: 'reported', words, onDesk}),
  deskSeen: (desk: string): DeskSeen => ({type: 'deskSeen', desk}),
  behind: ({seenOn}: DeskReport, desk: string): boolean => seenOn !== desk
};
