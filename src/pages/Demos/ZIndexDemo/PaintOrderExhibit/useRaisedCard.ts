import {useDecodedSearchParams} from '@navigation/search-params';
import {RaisedCard} from '../../ReaderSettings';
import {raisedCardChoice} from '../raisedCardChoice';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {'demos-raised': raised, keep} = useDecodedSearchParams(raisedCardChoice.decoders, raisedCardChoice.defaults);
  return {raised, raise: card => keep({'demos-raised': card})};
};
