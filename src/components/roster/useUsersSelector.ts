import {useContext} from 'react';
import {UsersState} from './usersSlice';
import {UsersContext} from './usersContext';

export const useUsersSelector = <Slice>(select: (state: UsersState) => Slice): Slice =>
  select(useContext(UsersContext).state);
