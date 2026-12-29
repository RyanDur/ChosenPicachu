import {Dispatch, createContext} from 'react';
import {UsersAction} from './usersActions';
import {UsersState, usersSlice} from './usersSlice';

type HeldUsers = {
  readonly state: UsersState;
  readonly dispatch: Dispatch<UsersAction>;
};

export const UsersContext = createContext<HeldUsers>({state: usersSlice.initial, dispatch: () => undefined});
