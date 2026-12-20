import {useContext} from 'react';
import {has, maybe} from '@ryandur/sand';
import {timeLeftWritten} from '../clock';
import {gameSetUp} from '../gameSetUp';
import {GameKind} from '../kept';
import {OnASquare, placement, Square} from '../model';
import {TheStillGame} from './theStillGame';

type StillGame = {
  readonly id: string;
  readonly kind: GameKind;
  readonly movesPlayed: number;
  readonly hasEnded: boolean;
  readonly said: string;
  readonly timeLeftSaid: string;
  readonly on: (square: Square) => OnASquare;
};

export const useStillGame = (): StillGame => {
  const {id, kind, position: {placed, turn, movesPlayed}, ended, timeLeft} = useContext(TheStillGame);
  const endingSaid = ended.map(ending => gameSetUp.endingSaid(kind, ending)).orElse('');
  const hasEnded = has(endingSaid);
  return {
    id,
    kind,
    movesPlayed,
    hasEnded,
    said: hasEnded ? endingSaid : gameSetUp.toMove(kind, turn),
    timeLeftSaid: maybe(kind.clock).map(clock => timeLeftWritten.onACard(clock, turn, timeLeft)).orElse(''),
    on: square => placement.on(placed, square)
  };
};
