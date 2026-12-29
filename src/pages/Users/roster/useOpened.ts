import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/search-params';
import {Opened, openings} from '../openings';
import {usersSelectors} from './usersSelectors';
import {useUsersSelector} from './useUsersSelector';

const address = {'users-id': schema.string, 'users-mode': openings.modeInAddress};

export const useOpened = (): Opened => {
  const {'users-id': id, 'users-mode': mode} = useDecodedSearchParams(address);
  return openings.of(useUsersSelector(usersSelectors.withId(id)), mode);
};
