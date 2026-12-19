import {useState} from 'react';
import {useDecodedSearchParams} from '@navigation/search-params';
import {gamePlaces} from './gamePlaces';

type Sitting = {readonly asked: string; readonly id: string};

const sittingAt = (asked: string): Sitting =>
  ({asked, id: asked === gamePlaces.newGame ? crypto.randomUUID() : asked});

// a new game has its id before its address does, so writing the id there leaves the game open
export const useBoardAsked = (): Sitting => {
  const {'games-board': asked = ''} = useDecodedSearchParams(gamePlaces.boardParam);
  const [sitting, setSitting] = useState(() => sittingAt(asked));
  if (sitting.asked !== asked) setSitting(sittingAt(asked));
  return sitting;
};
