import type {Slice} from '@components/store';
import {reducers} from '@components/store';
import {Arrangement, arrangements} from '@components/DragSortableTable/model';
import {User} from './profile';
import {UsersAction} from './usersActions';
import {userColumns} from './columns';
import {Membership} from './memberships';

export type RosterRequest = 'waiting' | 'arrived' | 'refused' | 'unreachable';

export type FriendsReports = Readonly<Partial<Record<string, Membership>>>;

export type UsersState = {
  readonly users: readonly User[];
  readonly arrangement: Arrangement;
  readonly friendsReports: FriendsReports;
  readonly confirmedAdds: number;
  readonly addInFlight: boolean;
  readonly rosterRequest: RosterRequest;
};

const ids = (users: readonly User[]): readonly string[] => users.map(({id}) => id);

const roster = (users: readonly User[], action: UsersAction): readonly User[] =>
  action.type === 'usersArrived' ? action.users : users;

const reporting = reducers.fromSome<FriendsReports, UsersAction>({
  friendAdded: (reports, {userId, friendId}): FriendsReports => ({...reports, [userId]: {change: 'added', friendId}}),
  friendRemoved: (reports, {userId, friendId}): FriendsReports => ({...reports, [userId]: {change: 'removed', friendId}})
});

const confirming = (count: number, action: UsersAction): number =>
  action.type === 'userAddConfirmed' ? count + 1 : count;

const awaitingAdd = reducers.fromSome<boolean, UsersAction>({
  userAddSent: (): boolean => true,
  userAddConfirmed: (): boolean => false,
  userAddRefused: (): boolean => false
});

const requesting = reducers.fromSome<RosterRequest, UsersAction>({
  opened: (): RosterRequest => 'waiting',
  usersArrived: (): RosterRequest => 'arrived',
  rosterRefused: (): RosterRequest => 'refused',
  serverUnreachable: (): RosterRequest => 'unreachable'
});

const seating = (arrangement: Arrangement, action: UsersAction): Arrangement =>
  arrangements.reducer(arrangement, action.type === 'usersArrived' ? arrangements.arrived(ids(action.users)) : action);

export const usersSlice: Slice<UsersState, UsersAction> = {
  initial: {
    users: [],
    arrangement: arrangements.of(userColumns.all.map(({name}) => name)),
    friendsReports: {},
    confirmedAdds: 0,
    addInFlight: false,
    rosterRequest: 'waiting'
  },
  reduce: (state, action) => ({
    users: roster(state.users, action),
    arrangement: seating(state.arrangement, action),
    friendsReports: reporting(state.friendsReports, action),
    confirmedAdds: confirming(state.confirmedAdds, action),
    addInFlight: awaitingAdd(state.addInFlight, action),
    rosterRequest: requesting(state.rosterRequest, action)
  })
};
