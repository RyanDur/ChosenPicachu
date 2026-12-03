import {useLocation} from 'react-router';
import {CarriedAddress, placesKept, useCarriedAddress} from '@navigation/search-params';

export const useDeskAddress = (): CarriedAddress =>
  useCarriedAddress().without(placesKept.names).toward(useLocation().pathname);
