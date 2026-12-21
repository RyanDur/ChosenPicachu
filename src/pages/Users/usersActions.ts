import {actions} from '@components/store';
import {ArrangementAction} from '@components/DragSortableTable/model';
import {NewUser, User, UserEdit} from './profile';

export type UsersAction =
  | ArrangementAction
  | {readonly type: 'opened'}
  | {readonly type: 'serverUnreachable'}
  | {readonly type: 'usersArrived'; readonly users: readonly User[]}
  | {readonly type: 'rosterRefused'}
  | {readonly type: 'userAdded'; readonly user: NewUser}
  | {readonly type: 'userAddSent'}
  | {readonly type: 'userAddConfirmed'}
  | {readonly type: 'userAddRefused'}
  | {readonly type: 'userUpdated'; readonly edit: UserEdit}
  | {readonly type: 'userRemoved'; readonly user: User}
  | {readonly type: 'changeSaved'}
  | {readonly type: 'friendAdded'; readonly userId: string; readonly friendId: string}
  | {readonly type: 'friendRemoved'; readonly userId: string; readonly friendId: string};

const action = actions.creatorsOf<UsersAction>();

export const usersActions = {
  opened: action('opened'),
  serverUnreachable: action('serverUnreachable'),
  usersArrived: action('usersArrived'),
  rosterRefused: action('rosterRefused'),
  userAdded: action('userAdded'),
  userAddSent: action('userAddSent'),
  userAddConfirmed: action('userAddConfirmed'),
  userAddRefused: action('userAddRefused'),
  userUpdated: ({friends: _friends, ...edit}: User) => action('userUpdated')({edit}),
  userRemoved: action('userRemoved'),
  changeSaved: action('changeSaved'),
  friendAdded: action('friendAdded'),
  friendRemoved: action('friendRemoved')
};
