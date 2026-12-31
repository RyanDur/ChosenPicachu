import {not} from '@ryandur/sand';
import {gameKind} from '../gameKind';
import {gameWords} from '../gameWords';
import {draws} from './draws';
import {useGameReading} from './gameReading';
import {playerChoice, useOpenGame} from './openGame';

type Draw = {
  readonly isOffered: boolean;
  readonly mayOffer: boolean;
  readonly said: string;
  readonly offers: () => void;
  readonly accepts: () => void;
  readonly declines: () => void;
};

export const useDraw = (): Draw => {
  const open = useOpenGame();
  const {kind, played: {moves}, hasHeardFromLichess, dispatch} = open;
  const goesOn = not(useGameReading().hasEnded());
  return {
    isOffered: goesOn && draws.isOffered(open.draws, moves),
    mayOffer: gameKind.isAgainstPerson(kind) && hasHeardFromLichess && goesOn && draws.mayOffer(open.draws, moves),
    said: draws.said(open.draws, moves, gameWords.opponentNamed(kind)),
    offers: () => dispatch(playerChoice.drawAsked({asked: 'offering'})),
    accepts: () => dispatch(playerChoice.drawAsked({asked: 'accepting'})),
    declines: () => dispatch(playerChoice.drawAsked({asked: 'declining'}))
  };
};
