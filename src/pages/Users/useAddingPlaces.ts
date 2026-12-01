import {createSearchParams} from 'react-router';
import {Paths} from '@navigation';
import {CarriedAddress, useCarriedAddress} from '@navigation/search-params';

type AddingPlaces = {
  adding: CarriedAddress;
  copying: (id: string) => CarriedAddress;
};

export const useAddingPlaces = (): AddingPlaces => {
  const leavingTheOpenUser = useCarriedAddress().without(['id', 'mode']);
  return {
    adding: leavingTheOpenUser.toward(Paths.users),
    copying: id => leavingTheOpenUser.toward(`${Paths.users}?${createSearchParams({id})}`)
  };
};
