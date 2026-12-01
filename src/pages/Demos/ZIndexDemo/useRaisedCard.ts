import {useSearchParamsObject} from '@navigation/search-params';
import {RaisedCard} from '../ReaderSettings';
import {raisedCard} from './raised-card';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {raised, updateSearchParams} = useSearchParamsObject({raised: raisedCard}, {raised: 'none'});
  return {raised, raise: card => updateSearchParams({raised: card})};
};
