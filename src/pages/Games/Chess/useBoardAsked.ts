import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';
import {useNewGameId} from './sitting';

type BoardAsked = {readonly asked: string; readonly id: string};

export const useBoardAsked = (): BoardAsked => {
  const {'games-board': asked = ''} = useDecodedSearchParams(chessPlaces.boardParam);
  const newGameId = useNewGameId();
  return {asked, id: asked === chessPlaces.newGame ? newGameId : asked};
};
