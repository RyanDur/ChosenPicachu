import {FC, PropsWithChildren, useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {chessPlaces} from '../chessPlaces';
import {sittings} from './sittings';
import {TheSitting} from './theSitting';

export const SittingContext: FC<PropsWithChildren> = ({children}) => {
  const {key: visit, hash} = useLocation();
  const writtenInPlace = useNavigationType() === NavigationType.Replace;
  const [sitting, dispatch] = useReducer(sittings.reduce, visit, sittings.atFirst);
  if (chessPlaces.landsOnTheGame(hash) && sitting.visit !== visit) {
    dispatch(writtenInPlace ? sittings.stayedSeated({visit}) : sittings.satDown(visit));
  }
  return <TheSitting.Provider value={sitting.newGameId}>{children}</TheSitting.Provider>;
};
