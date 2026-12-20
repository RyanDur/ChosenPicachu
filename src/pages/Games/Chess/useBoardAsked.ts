import {useState} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {ids} from '@components';
import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

type Sitting = {readonly visit: string; readonly newGameId: string};

type BoardAsked = {readonly asked: string; readonly id: string};

const sittingDownAt = (visit: string): Sitting => ({visit, newGameId: ids.fresh()});

export const useBoardAsked = (): BoardAsked => {
  const {'games-board': asked = ''} = useDecodedSearchParams(chessPlaces.boardParam);
  const {key: visit, hash} = useLocation();
  const writtenInPlace = useNavigationType() === NavigationType.Replace;
  const [sitting, setSitting] = useState(() => sittingDownAt(visit));
  if (chessPlaces.landsOnTheGame(hash) && sitting.visit !== visit) {
    setSitting(writtenInPlace ? {...sitting, visit} : sittingDownAt(visit));
  }
  return {asked, id: asked === chessPlaces.newGame ? sitting.newGameId : asked};
};
