import {useReducer} from 'react';
import {useLocation} from 'react-router';
import {chessPlaces} from '../chessAddress';
import {newGameIds} from './newGameIds';

export const useNewGameId = (): string => {
  const {key: visit, hash} = useLocation();
  const [{visit: visitOfTheId, newGameId}, dispatch] = useReducer(newGameIds.reduce, visit, newGameIds.atFirst);
  if (chessPlaces.landsOnTheGame(hash) && visitOfTheId !== visit) dispatch(newGameIds.visitStarted(visit));
  return newGameId;
};
