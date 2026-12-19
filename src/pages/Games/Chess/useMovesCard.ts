import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

type MovesCardShown = {readonly shown: boolean; readonly hideOrShow: () => void};

export const useMovesCard = (): MovesCardShown => {
  const {'games-details': chosen, keep} =
    useDecodedSearchParams(chessPlaces.movesCardParam, {'games-details': 'shown'});
  const shown = chosen === 'shown';
  return {shown, hideOrShow: () => keep({'games-details': shown ? 'hidden' : 'shown'})};
};
