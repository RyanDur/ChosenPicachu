import {FC} from 'react';
import {classes} from '@components';
import {Side} from '@components/chess/pieces';
import {useOpenGame} from '../../../game/openGame';
import {gameWords} from '../../../gameWords';
import {ClockStanding, useSideClock} from './useSideClock';

const clockLook: Readonly<Record<ClockStanding, string>> = {
  waiting: 'card club-outlined muted-ink',
  running: 'clock-running bold',
  low: 'clock-running clock-low bold',
  out: 'card clock-out bold'
};

export const SideClock: FC<{side: Side}> = ({side}) => {
  const {kind} = useOpenGame();
  const {whenTimed} = useSideClock(side);
  return whenTimed(({said, standing}) => <span role="timer" aria-label={gameWords.clockNamed(kind, side)}
    className={classes.of('side-clock rounded-corners steady-figures', clockLook[standing])}>{said}</span>);
};
