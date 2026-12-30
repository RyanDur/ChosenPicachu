import {useReducer} from 'react';
import {useLocation} from 'react-router';
import {chessPlaces} from '../chessAddress';
import {newGameIds} from './newGameIds';

export const useNewGameId = (): string => {
  const {key: visit, hash} = useLocation();
  const [sitting, dispatch] = useReducer(newGameIds.reduce, visit, newGameIds.atFirst);
  if (chessPlaces.landsOnTheGame(hash) && sitting.visit !== visit) dispatch(newGameIds.satDown(visit));
  return sitting.newGameId;
};
