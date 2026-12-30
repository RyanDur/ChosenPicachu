import {StorageRefusal} from '@transport';

export const signInKeepFailureText: Record<StorageRefusal, string> = {
  blocked: 'This browser does not let this site keep your sign-in, so it cannot sign you in.',
  full: 'This browser has no more room to keep your sign-in. Remove a game, or sign in without keeping it.'
};
