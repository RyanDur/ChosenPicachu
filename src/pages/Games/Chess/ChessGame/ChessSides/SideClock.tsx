import {FC} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {unions} from '@components/unions';
import {Clock, TimeLeft, timeLeftText} from '@components/chess/clock';
import {Side} from '@components/chess/pieces';
import {useGameReading} from '../../game/gameReading';
import {useHasClockStarted, useOpenGame, useTimeLeft} from '../../game/openGame';
import {gameWords} from '../../gameWords';

type Standing = 'waiting' | 'running' | 'low' | 'out';

const clockLook: Readonly<Record<Standing, string>> = {
  waiting: 'card club-outlined muted-ink',
  running: 'clock-running bold',
  low: 'clock-running clock-low bold',
  out: 'card clock-out bold'
};

const lowInMilliseconds = 20_000;

const millisecondsOn = (clock: Clock, side: Side, timeLeft?: TimeLeft): number =>
  maybe(timeLeft).mBind(left => unions.someCaseOf(clock, {wholeGame: (): number => left[side]})).orElse(Infinity);

export const SideClock: FC<{side: Side}> = ({side}) => {
  const {kind} = useOpenGame();
  const hasClockStarted = useHasClockStarted();
  const reading = useGameReading();
  const {clock} = kind;
  const timeLeft = useTimeLeft().orElse(undefined);
  const standing = (milliseconds: number): Standing => {
    if (reading.hasEnded()) return milliseconds === 0 ? 'out' : 'waiting';
    if (not(reading.isToMove(side) && hasClockStarted)) return 'waiting';
    return milliseconds <= lowInMilliseconds ? 'low' : 'running';
  };
  return has(clock) && <span role="timer" aria-label={gameWords.clockNamed(kind, side)}
    className={classes.of('side-clock rounded-corners steady-figures',
      clockLook[standing(millisecondsOn(clock, side, timeLeft))])}>{
      timeLeftText.onClock(clock, side, timeLeft)}</span>;
};
