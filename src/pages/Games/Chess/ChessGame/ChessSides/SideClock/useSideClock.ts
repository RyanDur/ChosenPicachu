import {ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {timeLeftText} from '@components/chess/clock';
import {Side} from '@components/chess/pieces';
import {useGameReading} from '../../../game/gameReading';
import {useHasClockStarted, useOpenGame, useTimeLeft} from '../../../game/openGame';

export type ClockStanding = 'waiting' | 'running' | 'low' | 'out';

type ShownClock = {readonly said: string; readonly standing: ClockStanding};

type SideClockRead = {readonly whenTimed: (show: (clock: ShownClock) => ReactNode) => ReactNode};

const lowInMilliseconds = 20_000;

export const useSideClock = (side: Side): SideClockRead => {
  const {kind} = useOpenGame();
  const left = useTimeLeft();
  const hasClockStarted = useHasClockStarted();
  const reading = useGameReading();
  const isLeftWithin = (milliseconds: number): boolean =>
    left.map(times => times[side] <= milliseconds).orElse(false);
  const standing = (): ClockStanding => {
    if (reading.hasEnded()) return isLeftWithin(0) ? 'out' : 'waiting';
    if (not(reading.isToMove(side) && hasClockStarted)) return 'waiting';
    return isLeftWithin(lowInMilliseconds) ? 'low' : 'running';
  };
  return {
    whenTimed: show => maybe(kind.clock)
      .map(clock => show({said: timeLeftText.onClock(clock, side, left.orElse(undefined)), standing: standing()}))
      .orElse(null)
  };
};
