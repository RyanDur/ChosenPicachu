import {useContext} from 'react';
import {has, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {playersOnLichess, WhyNotFound} from '../lichess';
import {Following, friendsKnown, FriendsKnown, WhyNotAdded} from './friendsKnown';
import {TheFriends} from './theFriends';
import {useFriendsAsked} from './useFriendsAsked';

type FriendSearch = {
  readonly search: string;
  readonly searchFor: (words: string) => void;
  readonly said: string;
  readonly follow: (name: string) => void;
  readonly isFollowing: boolean;
  readonly needsApproval: boolean;
  readonly timesFollowed: number;
};

const notAddedSaid: Record<WhyNotAdded, (name: string) => string> = {
  notAdded: name => `Lichess did not add ${name} to the players you follow. They may not accept followers.`,
  notNow: () => 'Lichess is not adding anyone to the players you follow right now. Try again later.',
  silent: name => `Lichess did not answer, so ${name} may not have been added. Reload the page to see.`
};

const notFoundSaid: Record<WhyNotFound, string> = {
  busy: 'Lichess is busy, so only your own list was searched. Try again in a minute.',
  silent: 'Lichess did not answer, so only your own list was searched. Try again in a minute.'
};

const followingSaid = (following: Following): string => unions.caseOf(following, 'type', {
  nobody: (): string => '',
  asking: (): string => '',
  needsApproval: (): string => 'Lichess has not let this site follow players for you. Continue to Lichess, and it ' +
    'asks you whether this site may.',
  followed: ({name}): string => `You now follow ${name}.`,
  notAdded: ({name, why}): string => notAddedSaid[why](name)
});

const foundSaid = (known: FriendsKnown, search: string): string => {
  const found = friendsKnown.notFollowedYet(known, search).length;
  if (found > 0) return `${found} ${found === 1 ? 'player' : 'players'} on Lichess that you do not follow yet.`;
  if (friendsKnown.onlyFoundThePlayer(known, search)) return 'The only player found on Lichess is you.';
  return has(friendsKnown.matching(known, search).friends)
    ? 'Everyone found is already in your list.'
    : `Nobody in your list or on Lichess has a name starting with “${search}”.`;
};

const lettersForLichess = 4;

const searchSaid = (known: FriendsKnown, search: string): string => {
  if (not(has(search)) || known.listing.type !== 'listed') return '';
  if (search.length < lettersForLichess) return has(friendsKnown.matching(known, search).friends)
    ? 'Showing your list. Type 4 letters or more to search all of Lichess too.'
    : 'Nobody in your list matches. Type 4 letters or more to search all of Lichess.';
  if (not(playersOnLichess.canBeSearchedFor(search))) return foundSaid(known, search);
  return friendsKnown.foundFor(known, search).map(answer => unions.caseOf(answer, 'type', {
    found: (): string => foundSaid(known, search),
    notFound: ({why}): string => notFoundSaid[why]
  })).orElse('Searching Lichess.');
};

export const useFriendSearch = (): FriendSearch => {
  const {known, follow, searchFor} = useContext(TheFriends);
  const {search} = useFriendsAsked();
  const {following, timesFollowed} = known;
  return {
    search,
    searchFor,
    follow,
    said: followingSaid(following) || searchSaid(known, search),
    isFollowing: following.type === 'asking',
    needsApproval: following.type === 'needsApproval',
    timesFollowed
  };
};
