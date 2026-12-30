import {unions} from '@components/unions';
import {UsersAPI} from './usersServer';
import {HTTPError} from '@transport';
import {profile} from './profile';
import {UsersListener} from './usersStore';
import {usersActions} from './usersActions';
import {usersSelectors} from './usersSelectors';

export const serverSync = (usersApi: UsersAPI, refused: (error: HTTPError) => void): UsersListener =>
  (previous, current, dispatch, action) => unions.someCaseOf(action, {
    opened: (): void => {
      usersApi.getAll()
        .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
        .onFailure(() => dispatch(usersActions.rosterRefused()))
        .onFailure(refused);
    },
    userAdded: ({user}): void => {
      if (usersSelectors.addWaits(previous)) return;
      dispatch(usersActions.userAddSent());
      usersApi.add(user)
        .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
        .onSuccess(() => dispatch(usersActions.userAddConfirmed()))
        .onFailure(() => dispatch(usersActions.userAddRefused()))
        .onFailure(refused);
    },
    userUpdated: ({edit}): void => {
      usersSelectors.withId(edit.id)(current()).map(known => usersApi.update({...known, ...edit})
        .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
        .onSuccess(() => dispatch(usersActions.changeSaved()))
        .onFailure(refused));
    },
    userRemoved: ({user}): void => {
      usersApi.delete(user)
        .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
        .onSuccess(() => dispatch(usersActions.changeSaved()))
        .onFailure(refused);
    },
    friendAdded: ({userId, friendId}): void => {
      usersSelectors.withId(userId)(current())
        .map(known => usersApi.update(profile.befriended(known, friendId))
          .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
          .onFailure(refused));
    },
    friendRemoved: ({userId, friendId}): void => {
      usersSelectors.withId(userId)(current())
        .map(known => usersApi.update(profile.unfriended(known, friendId))
          .onSuccess(arrived => dispatch(usersActions.usersArrived({users: arrived})))
          .onFailure(refused));
    }
  });
