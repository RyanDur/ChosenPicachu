import {Side} from '@components/chess';
import {clocks, WholeGame} from './clocks';

export type TimeLeft = Readonly<Record<Side, number>>;

export type PlayersTimeLeft = {readonly per: 'game' | 'move'; readonly seconds: number};

const millisecondsInASecond = 1000;

const atFirst = (clock: WholeGame): TimeLeft => {
  const milliseconds = clocks.startingSeconds(clock) * millisecondsInASecond;
  return {white: milliseconds, black: milliseconds};
};

const spent = (left: TimeLeft, side: Side, milliseconds: number): TimeLeft =>
  ({...left, [side]: Math.max(0, left[side] - milliseconds)});

const added = (left: TimeLeft, side: Side, seconds: number): TimeLeft =>
  ({...left, [side]: left[side] + seconds * millisecondsInASecond});

export const timeLeft = {atFirst, spent, added};
