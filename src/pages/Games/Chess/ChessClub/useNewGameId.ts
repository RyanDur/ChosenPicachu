import {useReducer} from 'react';
import {useLocation} from 'react-router';
import {chessPlaces} from '../chessAddress';
import {sittings} from './sittings';

export const useNewGameId = (): string => {
  const {key: visit, hash} = useLocation();
  const [sitting, dispatch] = useReducer(sittings.reduce, visit, sittings.atFirst);
  if (chessPlaces.landsOnTheGame(hash) && sitting.visit !== visit) dispatch(sittings.satDown(visit));
  return sitting.newGameId;
};
