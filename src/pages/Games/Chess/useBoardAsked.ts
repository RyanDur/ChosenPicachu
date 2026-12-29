import {useDecodedSearchParams} from '@navigation/searchParams';
import {chessPlaces} from './chessPlaces';

export const useBoardAsked = (): string => {
  const {'games-board': asked = ''} = useDecodedSearchParams(chessPlaces.boardParam);
  return asked;
};
