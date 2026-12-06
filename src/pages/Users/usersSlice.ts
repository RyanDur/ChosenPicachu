import type {Slice} from '@components/store';
import {unions} from '@components/unions';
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

const reporting = (reports: FriendsReports, action: UsersAction): FriendsReports =>
  unions.someCaseOf(action, 'type', {
    friendAdded: ({userId, friendId}): FriendsReports => ({...reports, [userId]: {change: 'added', friendId}}),
    friendRemoved: ({userId, friendId}): FriendsReports => ({...reports, [userId]: {change: 'removed', friendId}})
  }).orElse(reports);

const confirming = (count: number, action: UsersAction): number =>
  action.type === 'userAddConfirmed' ? count + 1 : count;

const awaitingAdd = (inFlight: boolean, action: UsersAction): boolean => unions.someCaseOf(action, 'type', {
  userAddSent: (): boolean => true,
  userAddConfirmed: (): boolean => false,
  userAddRefused: (): boolean => false
}).orElse(inFlight);

const requesting = (request: RosterRequest, action: UsersAction): RosterRequest =>
  unions.someCaseOf(action, 'type', {
    opened: (): RosterRequest => 'waiting',
    usersArrived: (): RosterRequest => 'arrived',
    rosterRefused: (): RosterRequest => 'refused',
    serverUnreachable: (): RosterRequest => 'unreachable'
  }).orElse(request);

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
