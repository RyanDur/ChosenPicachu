import {ReactNode, useContext} from 'react';
import {empty, maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Friend, FriendsPermission, usePlayer} from '../lichess';
import {FriendPage, friendPages} from './friendPages';
import {friendsKnown, LastPlayed, WhyMissing, WhyStopped} from './friendsKnown';
import {TheFriends} from './theFriends';
import {useFriendsAsked} from './useFriendsAsked';

type Friends = {
  readonly stoppedAsking: boolean;
  readonly needsApproval: boolean;
  readonly said: string;
  readonly opened: FriendPage<Friend>;
  readonly whenRated: (friend: Friend, show: (rating: number) => ReactNode, unrated: () => ReactNode) => ReactNode;
  readonly whenHeard: (name: string, show: (heard: LastPlayed) => ReactNode, unheard: () => ReactNode) => ReactNode;
};

const missingSaid: Record<WhyMissing, string> = {
  busy: 'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so the players you follow are missing here. Reload the page in a minute to ask again.',
  notPermitted: ''
};

const stoppedSaid: Record<WhyStopped, string> = {
  busy: 'Lichess is busy, so when you last played may be missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so when you last played may be missing here. Reload the page in a minute to ask again.',
  signInEnded: '',
  signedOut: ''
};

const listedSaid = ({friends, isWhole}: ReturnType<typeof friendsKnown.listedIn>): string => {
  if (not(isWhole)) return 'Lichess stopped before the end of your list, so some players may be missing here. ' +
    'Reload the page in a minute to ask again.';
  return empty(friends) ? 'You follow nobody on Lichess yet. Follow a player there, and they are listed here.' : '';
};

export const useFriends = (): Friends => {
  const known = useContext(TheFriends);
  const {friendsPermission} = usePlayer();
  const {page} = useFriendsAsked();
  const {listing, lastPlayed, whyStopped} = known;
  const wasRefused = unions.someCaseOf(listing, 'type', {
    notListed: ({why}): boolean => why === 'notPermitted'
  }).orElse(false);
  const saidOfTheList = unions.caseOf(listing, 'type', {
    asking: (): string => 'Asking Lichess who you follow.',
    listed: ({listed}): string => listedSaid(listed),
    notListed: ({why}): string => missingSaid[why]
  });
  const needsApproval: Record<FriendsPermission, boolean> = {given: wasRefused, notGiven: true, beingGiven: false};
  return {
    needsApproval: needsApproval[friendsPermission()],
    said: saidOfTheList || whyStopped.map(why => stoppedSaid[why]).orElse(''),
    opened: friendPages.opened(friendsKnown.listedIn(known), page),
    stoppedAsking: whyStopped.either(() => true, () => false),
    whenRated: ({rapid}, show, unrated) => maybe(rapid).map(show).orElse(unrated()),
    whenHeard: (name, show, unheard) => maybe(lastPlayed.get(name)).map(show).orElse(unheard())
  };
};
