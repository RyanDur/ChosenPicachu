import {useState} from 'react';
import {useLocation} from 'react-router';
import {useDecodedSearchParams} from '@navigation/search-params';
import {gamePlaces} from './gamePlaces';

type Sitting = {readonly asked: string; readonly id: string; readonly visit: string};

const sittingAt = (asked: string, visit: string): Sitting =>
  ({asked, visit, id: asked === gamePlaces.newGame ? crypto.randomUUID() : asked});

// a new game has its id before its address does, so writing the id there leaves the game open, and a second new
// game asked for at the same address is another visit
export const useBoardAsked = (): Sitting => {
  const {'games-board': asked = ''} = useDecodedSearchParams(gamePlaces.boardParam);
  const {key} = useLocation();
  const [sitting, setSitting] = useState(() => sittingAt(asked, key));
  const anotherNewGame = asked === gamePlaces.newGame && sitting.visit !== key;
  if (sitting.asked !== asked || anotherNewGame) setSitting(sittingAt(asked, key));
  return sitting;
};
