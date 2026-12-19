import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';

type Details = {readonly shown: boolean; readonly change: () => void};

export const useDetails = (): Details => {
  const {'games-details': details, keep} = useDecodedSearchParams(chessPlaces.detailsParam, {'games-details': 'shown'});
  const shown = details === 'shown';
  return {shown, change: () => keep({'games-details': shown ? 'hidden' : 'shown'})};
};
