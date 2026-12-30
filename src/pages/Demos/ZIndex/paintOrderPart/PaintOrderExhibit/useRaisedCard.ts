import {useDecodedSearchParams} from '@navigation/searchParams';
import {RaisedCard} from '../../../readerSettings';
import {raisedCardChoice} from '../../raisedCardChoice';

type RaisedChoice = {
  raised: RaisedCard;
  raise: (card: RaisedCard) => void;
};

export const useRaisedCard = (): RaisedChoice => {
  const {'demos-raised': raised, keep} = useDecodedSearchParams(raisedCardChoice.decoders, raisedCardChoice.defaults);
  return {raised, raise: card => keep({'demos-raised': card})};
};
