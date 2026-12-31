import {has, Maybe, maybe} from '@ryandur/sand';
import {CalendarDay} from '@components/dates';
import {arrangements, ColumnLabel, TableColumn} from '@components/DragSortableTable/model';
import {User} from './profile';
import {userColumns} from './userColumns';
import {FriendChange} from './friendChanges';
import {RosterRequest, UsersState} from './usersSlice';

const holdingAdds: ReadonlySet<RosterRequest> = new Set(['waiting', 'unreachable']);

const inOrder = (users: readonly User[], order: readonly string[]): readonly User[] =>
  order.flatMap(id => users.filter(user => user.id === id));

const sortKeyOf = (users: readonly User[], today: CalendarDay) => {
  const rows = userColumns.seated(users, today);
  return (row: string, column: string) =>
    maybe(rows.find(({key}) => key === row)).mBind(seated => maybe(seated.values[column]));
};

type UsersSelectors = {
  arranged: (today: CalendarDay) => (state: UsersState) => readonly User[];
  columns: (state: UsersState) => readonly TableColumn<ColumnLabel>[];
  withId: (id?: string) => (state: UsersState) => Maybe<User>;
  friendsReportOf: (userId: string) => (state: UsersState) => Maybe<FriendChange>;
  confirmedAdds: (state: UsersState) => number;
  addInFlight: (state: UsersState) => boolean;
  addWaits: (state: UsersState) => boolean;
};

export const usersSelectors: UsersSelectors = {
  arranged: today => ({users, arrangement}) =>
    inOrder(users, arrangements.standingOf(arrangement, sortKeyOf(users, today))),
  columns: ({arrangement}) => arrangement.columns.map(name => ({
    name,
    data: maybe(userColumns.all.find(column => column.name === name)).map(column => column.data).orElse({label: name}),
    sorted: has(arrangement.sort) && arrangement.sort.column === name ? arrangement.sort.direction : undefined
  })),
  withId: id => ({users}) => maybe(users.find(user => user.id === id)),
  friendsReportOf: userId => ({friendsReports}) => maybe(friendsReports[userId]),
  confirmedAdds: ({confirmedAdds}) => confirmedAdds,
  addInFlight: ({addInFlight}) => addInFlight,
  addWaits: ({addInFlight, rosterRequest}) => addInFlight || holdingAdds.has(rosterRequest)
};
