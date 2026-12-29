import {Dispatch, useContext} from 'react';
import {UsersAction} from './usersActions';
import {UsersContext} from './usersContext';

export const useUsersDispatch = (): Dispatch<UsersAction> => useContext(UsersContext).dispatch;
