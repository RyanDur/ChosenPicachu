import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';
import {User} from '../profile';
import {usersSelectors} from './usersSelectors';
import {useUsersSelector} from './useUsersSelector';

type FoundUser = {
  whenFound: (show: (user: User) => ReactElement) => ReactElement | null;
};

const found = (user: Maybe<User>): FoundUser => ({whenFound: show => user.map(show).orNull()});

export const useUser = (id: string): FoundUser => found(useUsersSelector(usersSelectors.withId(id)));
