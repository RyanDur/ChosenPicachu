import {Paths} from '@navigation';
import {CarriedAddress, useCarriedAddress} from '@navigation/search-params';
import {addingLeaves} from './adding-leaves';

type AddingPlaces = {
  adding: CarriedAddress;
};

export const useAddingPlaces = (): AddingPlaces => ({
  adding: useCarriedAddress().without(addingLeaves).toward(Paths.users)
});
