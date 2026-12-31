import {has} from '@ryandur/sand';
import {CalendarDay, calendarDistance} from '@components/dates';
import {ColumnLabel, TableRow} from '@components/DragSortableTable/model';
import {User} from './profile';

type UserColumns = {
  all: readonly {name: string; data: ColumnLabel}[];
  seated: (users: readonly User[], today: CalendarDay) => readonly TableRow[];
  worksFromHome: (user: User) => string;
};

const worksFromHome = (user: User): string => user.work === 'home' ? 'Yes' : 'No';

export const userColumns: UserColumns = {
  all: [
    {name: 'full-name', data: {label: 'Full Name'}},
    {name: 'home-city', data: {label: 'Home City'}},
    {name: 'age', data: {label: 'Age'}},
    {name: 'friends', data: {label: 'Friends'}},
    {name: 'works-from-home', data: {label: 'Works from Home'}}
  ],
  seated: (users, today) => users.map(user => ({
    key: user.id,
    values: {
      age: has(user.person.dateOfBirth) ? calendarDistance.days(user.person.dateOfBirth, today) : undefined,
      'works-from-home': worksFromHome(user)
    }
  })),
  worksFromHome
};
