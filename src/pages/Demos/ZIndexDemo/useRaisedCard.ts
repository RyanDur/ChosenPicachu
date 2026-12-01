import {useSearchParamsObject} from '@navigation/search-params';
import {RaisedCard} from '../ReaderSettings';
import {raisedCardChoice} from './raised-card-choice';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {raised, updateSearchParams} = useSearchParamsObject(raisedCardChoice.decoders, raisedCardChoice.defaults);
  return {raised, raise: card => updateSearchParams({raised: card})};
};
