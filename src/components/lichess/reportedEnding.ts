import {has, maybe, not} from '@ryandur/sand';
import {pieces, Side} from '@components/chess/pieces';
import {ToldEnding} from '@components/chess/endings';

type Report = {readonly status: string; readonly winner?: Side; readonly toMove: Side};

const stillPlayed: readonly string[] = ['created', 'started'];

const loserIn = ({winner, toMove}: Report): Side => maybe(winner).map(pieces.otherSide).orElse(toMove);

const known = new Map<string, (report: Report) => ToldEnding>([
  ['mate', report => ({type: 'checkmated', side: loserIn(report)})],
  ['resign', report => ({type: 'resigned', side: loserIn(report)})],
  ['stalemate', () => ({type: 'stalemated'})],
  ['outoftime', report => ({type: 'ranOutOfTime', side: loserIn(report), isDrawn: not(has(report.winner))})],
  ['draw', () => ({type: 'drawnWithNoReason'})],
  ['aborted', () => ({type: 'calledOff'})]
]);

const over = ({winner}: Report): ToldEnding => ({type: 'over', winner});

export const reportedEnding = {
  from: (report: Report): ToldEnding | undefined => stillPlayed.includes(report.status)
    ? undefined
    : maybe(known.get(report.status)).orElse(over)(report)
};
