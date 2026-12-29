import {FC} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {unions} from '@components/unions';
import {Clock, TimeLeft, timeLeftWritten} from '@components/chess/clock';
import {Side} from '@components/chess';
import {useChessGame} from '../../game';
import {gameClock} from '../../game/openGame';
import {gameSetUp} from '../../gameSetUp';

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
  const {kind, played, reading, timeLeft} = useChessGame();
  const {clock} = kind;
  const standing = (milliseconds: number): Standing => {
    if (reading.hasEnded()) return milliseconds === 0 ? 'out' : 'waiting';
    if (not(reading.isToMove(side) && gameClock.isRunning(played))) return 'waiting';
    return milliseconds <= lowInMilliseconds ? 'low' : 'running';
  };
  return has(clock) && <span role="timer" aria-label={gameSetUp.clockNamed(kind, side)}
    className={classes.of('side-clock rounded-corners steady-figures',
      clockLook[standing(millisecondsOn(clock, side, timeLeft))])}>{
      timeLeftWritten.onTheClock(clock, side, timeLeft)}</span>;
};
