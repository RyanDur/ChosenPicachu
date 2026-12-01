import {useSearchParamsObject} from '@navigation/search-params';
import {RaisedCard} from '../ReaderSettings';
import {raisedCardParam} from './raised-card-param';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {raised, updateSearchParams} = useSearchParamsObject({raised: raisedCardParam}, {raised: 'none'});
  return {raised, raise: card => updateSearchParams({raised: card})};
};
