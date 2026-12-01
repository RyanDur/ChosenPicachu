import {UsersAPI} from './usersApi';
import {HTTPError} from '@transport';
import {profile} from './profile';
import {UsersListener} from './usersStore';
import {usersActions} from './usersActions';
import {usersSelectors} from './usersSelectors';

export const syncing = (
  usersApi: UsersAPI,
  saved: (place: string) => void,
  refused: (error: HTTPError) => void
): UsersListener =>
  (previous, current, dispatch, action) => {
    switch (action.type) {
      case 'opened':
        usersApi.getAll()
          .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
          .onFailure(() => dispatch(usersActions.rosterRefused()))
          .onFailure(refused);
        return;
      case 'userAdded':
        if (usersSelectors.addWaits(previous)) return;
        dispatch(usersActions.userAddSent());
        usersApi.add(action.user)
          .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
          .onSuccess(() => dispatch(usersActions.userAddConfirmed()))
          .onFailure(() => dispatch(usersActions.userAddRefused()))
          .onFailure(refused);
        return;
      case 'userUpdated':
        usersSelectors.withId(action.edit.id)(current()).map(known => usersApi.update({...known, ...action.edit})
          .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
          .onSuccess(() => saved(action.place))
          .onFailure(refused));
        return;
      case 'userRemoved':
        usersApi.delete(action.user)
          .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
          .onSuccess(() => saved(action.place))
          .onFailure(refused);
        return;
      case 'friendAdded':
        usersSelectors.withId(action.userId)(current())
          .map(known => usersApi.update(profile.befriended(known, action.friendId))
            .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
            .onFailure(refused));
        return;
      case 'friendRemoved':
        usersSelectors.withId(action.userId)(current())
          .map(known => usersApi.update(profile.unfriended(known, action.friendId))
            .onSuccess(arrived => dispatch(usersActions.usersArrived(arrived)))
            .onFailure(refused));
        return;
      default:
        return;
    }
  };
