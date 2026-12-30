import {unions} from '@components/unions';
import type {SignInState} from './heldSignIn';
import {Permission, permissions} from './permissions';

export type FriendsAccess = Extract<Permission, `follow:${string}`>;

export type FriendsPermission = 'given' | 'notGiven' | 'beingGiven';

const heldIn = (
  signInState: SignInState, wanted: FriendsAccess
): FriendsPermission => unions.someCaseOf(signInState, {
  signedIn: ({who, isApproving}): FriendsPermission => {
    if (isApproving) return 'beingGiven';
    return permissions.include(who.permissions, wanted) ? 'given' : 'notGiven';
  }
}).orElse('notGiven');

export const friendsPermission = {heldIn};
