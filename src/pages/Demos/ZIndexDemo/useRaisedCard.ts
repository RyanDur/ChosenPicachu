import {useSearchParamsObject} from '@navigation/search-params';
import {RaisedCard} from '../ReaderSettings';
import {raisedCardChoice} from './raised-card-choice';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {'demos-raised': raised, updateSearchParams} =
    useSearchParamsObject(raisedCardChoice.decoders, raisedCardChoice.defaults);
  return {raised, raise: card => updateSearchParams({'demos-raised': card})};
};
