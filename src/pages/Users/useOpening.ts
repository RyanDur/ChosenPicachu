import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Opening, openings} from './openings';
import {usersSelectors, useUsersSelector} from '@components/roster';

const address = {'users-id': schema.string, 'users-mode': openings.modeInAddress};

export const useOpening = (): Opening => {
  const {'users-id': id, 'users-mode': mode} = useDecodedSearchParams(address);
  return openings.of(useUsersSelector(usersSelectors.withId(id)), mode);
};
