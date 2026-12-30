import {millisecondsInSecond} from 'date-fns/constants';
import {Side} from '../pieces';
import {clocks, WholeGame} from './clocks';

export type TimeLeft = Readonly<Record<Side, number>>;

export type PlayersTimeLeft = {readonly per: 'game' | 'move'; readonly seconds: number};

const atFirst = (clock: WholeGame): TimeLeft => {
  const milliseconds = clocks.startingSeconds(clock) * millisecondsInSecond;
  return {white: milliseconds, black: milliseconds};
};

const spent = (left: TimeLeft, side: Side, milliseconds: number): TimeLeft =>
  ({...left, [side]: Math.max(0, left[side] - milliseconds)});

const added = (left: TimeLeft, side: Side, seconds: number): TimeLeft =>
  ({...left, [side]: left[side] + seconds * millisecondsInSecond});

export const timeLeft = {atFirst, spent, added};
