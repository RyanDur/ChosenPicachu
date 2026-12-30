import {useDecodedSearchParams} from '@navigation/searchParams';
import {chessPlaces} from './chessPlaces';

type MovesCardToggle = {readonly shown: boolean; readonly hideOrShow: () => void};

export const useMovesCard = (): MovesCardToggle => {
  const {'games-details': chosen, keep} =
    useDecodedSearchParams(chessPlaces.movesCardParam, {'games-details': 'shown'});
  const shown = chosen === 'shown';
  return {shown, hideOrShow: () => keep({'games-details': shown ? 'hidden' : 'shown'})};
};
