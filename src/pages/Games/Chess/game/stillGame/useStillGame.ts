import {useContext} from 'react';
import {has, is, maybe, not} from '@ryandur/sand';
import {clocks, timeLeftWritten} from '@components/chess/clock';
import {Square} from '@components/chess';
import {BoardSquare, placement} from '@components/chess/rules';
import {gameSetUp} from '../../gameSetUp';
import {GameKind} from '../../gameKind';
import {StillGameContext} from './stillGameContext';

type StillGameReading = {
  readonly id: string;
  readonly kind: GameKind;
  readonly tags: readonly string[];
  readonly movesPlayed: number;
  readonly hasEnded: boolean;
  readonly said: string;
  readonly timeLeftSaid: string;
  readonly on: (square: Square) => BoardSquare;
};

export const useStillGame = (): StillGameReading => {
  const {
    id, kind, position: {placed, turn, movesPlayed}, ended, timeLeft, playersTimeLeft
  } = useContext(StillGameContext);
  const endingSaid = ended.map(ending => gameSetUp.endingSaid(kind, ending)).orElse('');
  const hasEnded = has(endingSaid);
  // Lichess gives a game still going its time left, and never the clock it started with
  const isClockUntold = is(playersTimeLeft) && not(kind.clock);
  return {
    id,
    kind,
    tags: [...gameSetUp.tagsBesideTheClock(kind), ...(isClockUntold ? [] : [clocks.said(kind.clock)])],
    movesPlayed,
    hasEnded,
    said: hasEnded ? endingSaid : gameSetUp.toMove(kind, turn),
    timeLeftSaid: maybe(playersTimeLeft)
      .map(left => gameSetUp.isOpponentsMove(kind, turn) ? '' : timeLeftWritten.ofThePlayer(left))
      .or(() => maybe(kind.clock).map(clock => timeLeftWritten.onACard(clock, turn, timeLeft))).orElse(''),
    on: square => placement.on(placed, square)
  };
};
