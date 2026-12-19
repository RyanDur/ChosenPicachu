import {useState} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {useDecodedSearchParams} from '@navigation/search-params';
import {gamePlaces} from './gamePlaces';

type Sitting = {readonly visit: string; readonly newGameId: string};

type BoardAsked = {readonly asked: string; readonly id: string};

const sittingDownAt = (visit: string): Sitting => ({visit, newGameId: crypto.randomUUID()});

export const useBoardAsked = (): BoardAsked => {
  const {'games-board': asked = ''} = useDecodedSearchParams(gamePlaces.boardParam);
  const {key: visit} = useLocation();
  const addressWrittenInPlace = useNavigationType() === NavigationType.Replace;
  const [sitting, setSitting] = useState(() => sittingDownAt(visit));
  if (sitting.visit !== visit) setSitting(addressWrittenInPlace ? {...sitting, visit} : sittingDownAt(visit));
  return {asked, id: asked === gamePlaces.newGame ? sitting.newGameId : asked};
};
