import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

type Details = {readonly shown: boolean; readonly hideOrShow: () => void};

export const useDetails = (): Details => {
  const {'games-details': details, keep} = useDecodedSearchParams(chessPlaces.detailsParam, {'games-details': 'shown'});
  const shown = details === 'shown';
  return {shown, hideOrShow: () => keep({'games-details': shown ? 'hidden' : 'shown'})};
};
