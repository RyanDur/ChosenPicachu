import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {classes} from '@components';
import {unions} from '@components/unions';
import {timeLeftText} from '@components/chess/clock';
import {Side} from '@components/chess/pieces';
import {useGameReading} from '../../game/gameReading';
import {useHasClockStarted, useMillisecondsLeft, useOpenGame} from '../../game/openGame';
import {gameWords} from '../../gameWords';

type Standing = 'waiting' | 'running' | 'low' | 'out';

const clockLook: Readonly<Record<Standing, string>> = {
  waiting: 'card club-outlined muted-ink',
  running: 'clock-running bold',
  low: 'clock-running clock-low bold',
  out: 'card clock-out bold'
};

const lowInMilliseconds = 20_000;

export const SideClock: FC<{side: Side}> = ({side}) => {
  const {kind} = useOpenGame();
  const hasClockStarted = useHasClockStarted();
  const reading = useGameReading();
  const {clock} = kind;
  const millisecondsLeft = useMillisecondsLeft(side);
  const standing = (): Standing => {
    if (reading.hasEnded()) return millisecondsLeft === 0 ? 'out' : 'waiting';
    if (not(reading.isToMove(side) && hasClockStarted)) return 'waiting';
    return millisecondsLeft <= lowInMilliseconds ? 'low' : 'running';
  };
  return has(clock) && <span role="timer" aria-label={gameWords.clockNamed(kind, side)}
    className={classes.of('side-clock rounded-corners steady-figures', clockLook[standing()])}>
    {unions.caseOf(clock, {
      wholeGame: (): string => timeLeftText.ofGame(millisecondsLeft),
      eachMove: ({days}): string => timeLeftText.ofDays(days)
    })}
  </span>;
};
