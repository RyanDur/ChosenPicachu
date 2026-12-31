import {actions} from '@components/store';
import {ArrangementAction} from '@components/DragSortableTable/model';
import {NewUser, User, UserEdit} from './profile';

export type UsersAction =
  | ArrangementAction
  | {readonly type: 'opened'}
  | {readonly type: 'serverNotReached'}
  | {readonly type: 'rosterArrived'; readonly users: readonly User[]}
  | {readonly type: 'rosterRefused'}
  | {readonly type: 'added'; readonly user: NewUser}
  | {readonly type: 'addSent'}
  | {readonly type: 'addConfirmed'}
  | {readonly type: 'addRefused'}
  | {readonly type: 'updated'; readonly edit: UserEdit}
  | {readonly type: 'removed'; readonly user: User}
  | {readonly type: 'changeSaved'}
  | {readonly type: 'friendAdded'; readonly userId: string; readonly friendId: string}
  | {readonly type: 'friendRemoved'; readonly userId: string; readonly friendId: string};

const action = actions.creatorsOf<UsersAction>();

export const usersActions = {
  opened: action('opened'),
  serverNotReached: action('serverNotReached'),
  rosterArrived: action('rosterArrived'),
  rosterRefused: action('rosterRefused'),
  added: action('added'),
  addSent: action('addSent'),
  addConfirmed: action('addConfirmed'),
  addRefused: action('addRefused'),
  updated: ({friends: _friends, ...edit}: User) => action('updated')({edit}),
  removed: action('removed'),
  changeSaved: action('changeSaved'),
  friendAdded: action('friendAdded'),
  friendRemoved: action('friendRemoved')
};
