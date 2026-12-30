import {maybe} from '@ryandur/sand';
import {secondsInDay, secondsInHour} from 'date-fns/constants';
import {unions} from '@components/unions';
import {Side} from '../pieces';
import {Clock} from './clocks';
import {counted} from './counted';
import {PlayersTimeLeft, timeLeft, TimeLeft} from './timeLeft';

const twoFigures = (count: number): string => String(count).padStart(2, '0');

const ofGame = (milliseconds: number): string => {
  const seconds = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = twoFigures(Math.floor(seconds % 3600 / 60));
  return [...(hours > 0 ? [hours] : []), minutes, twoFigures(seconds % 60)].join(':');
};

const forMove = (days: number): string => counted.of(days, 'days');

const onClock = (clock: Clock, side: Side, left?: TimeLeft): string => unions.caseOf(clock, {
  wholeGame: (whole): string => ofGame(maybe(left).orElse(timeLeft.atFirst(whole))[side]),
  eachMove: ({days}): string => forMove(days)
});

const onCard = (clock: Clock, side: Side, left?: TimeLeft): string =>
  `${onClock(clock, side, left)} ${unions.caseOf(clock, {
    wholeGame: (): string => 'left',
    eachMove: (): string => 'for this move'
  })}`;

const newMoveAllowanceSeconds = secondsInHour;

const wholeDays = (seconds: number): number => Math.floor((seconds + newMoveAllowanceSeconds) / secondsInDay);

const ofMove = (seconds: number): string =>
  wholeDays(seconds) < 1 ? ofGame(seconds * 1000) : forMove(wholeDays(seconds));

const leftFor: Record<PlayersTimeLeft['per'], (seconds: number) => string> = {
  move: seconds => `${ofMove(seconds)} for this move`,
  game: seconds => `${ofGame(seconds * 1000)} left`
};

const ofPlayer = ({per, seconds}: PlayersTimeLeft): string => leftFor[per](seconds);

export const timeLeftText = {ofGame, forMove, onClock, onCard, ofPlayer};
