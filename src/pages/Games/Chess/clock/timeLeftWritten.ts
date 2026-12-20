import {maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Side} from '../model';
import {Clock} from './clocks';
import {counted} from './counted';
import {timeLeft, TimeLeft} from './timeLeft';

const twoFigures = (count: number): string => String(count).padStart(2, '0');

const ofTheGame = (milliseconds: number): string => {
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = twoFigures(Math.floor(seconds % 3600 / 60));
  return [...(hours > 0 ? [hours] : []), minutes, twoFigures(seconds % 60)].join(':');
};

const forAMove = (days: number): string => counted.of(days, 'days');

const onTheClock = (clock: Clock, side: Side, left?: TimeLeft): string => unions.caseOf(clock, 'type', {
  wholeGame: (whole): string => ofTheGame(maybe(left).orElse(timeLeft.atFirst(whole))[side]),
  eachMove: ({days}): string => forAMove(days)
});

const onACard = (clock: Clock, side: Side, left?: TimeLeft): string =>
  `${onTheClock(clock, side, left)} ${unions.caseOf(clock, 'type', {
    wholeGame: (): string => 'left',
    eachMove: (): string => 'for this move'
  })}`;

export const timeLeftWritten = {ofTheGame, forAMove, onTheClock, onACard};
