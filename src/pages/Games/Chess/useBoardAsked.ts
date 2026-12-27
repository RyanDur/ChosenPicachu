import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

export const useBoardAsked = (): string => {
  const {'games-board': asked = ''} = useDecodedSearchParams(chessPlaces.boardParam);
  return asked;
};
