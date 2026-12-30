import {useContext} from 'react';
import {has, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {playersOnLichess, SearchFailure} from '@components/lichess/otherPlayers';
import {Following, friendsKnown, FriendsKnown, WhyNotAdded} from './friendsKnown';
import {FriendsContext} from './friendsContext';

type FriendSearchField = {
  readonly typed: string;
  readonly types: (words: string) => void;
  readonly leavesTheSearch: () => void;
  readonly said: string;
  readonly follow: (name: string) => void;
  readonly isFollowing: boolean;
  readonly needsApproval: boolean;
  readonly timesFollowed: number;
};

const notAddedSaid: Record<WhyNotAdded, (name: string) => string> = {
  notAdded: name => `Lichess did not add ${name} to the players you follow. They may not accept followers.`,
  busy: () => 'Lichess is busy. Try again in a minute.',
  tooManyLately: () => 'Lichess has had too many follows from you lately, so try again later.',
  listFull: () => 'You follow as many players as Lichess allows, so unfollow someone to follow another.',
  silent: name => `Lichess did not answer, so ${name} may not have been added. Reload the page to see.`
};

const notFoundSaid: Record<SearchFailure, string> = {
  busy: 'Lichess is busy, so only your own list was searched. Try again in a minute.',
  silent: 'Lichess did not answer, so only your own list was searched. Try again in a minute.'
};

const followingSaid = (following: Following): string => unions.caseOf(following, {
  nobody: (): string => '',
  asking: (): string => '',
  needsApproval: (): string => 'Lichess has not let this site follow players for you. Continue to Lichess, and it ' +
    'asks you whether this site may.',
  followed: ({name}): string => `You now follow ${name}.`,
  notAdded: ({name, why}): string => notAddedSaid[why](name)
});

const typeLetters = `Type ${playersOnLichess.lettersToSearch} letters or more`;

const foundSaid = (known: FriendsKnown, search: string): string => {
  const found = friendsKnown.notFollowedYet(known, search);
  const players = found.length === 1 ? 'player' : 'players';
  if (has(found)) return `${found.length} ${players} on Lichess that you do not follow yet.`;
  if (friendsKnown.onlyFoundThePlayer(known, search)) return 'The only player found on Lichess is you.';
  if (has(friendsKnown.namesFound(known, search))) return friendsKnown.foundThePlayer(known, search)
    ? 'Everyone else found is already in your list.'
    : 'Everyone found is already in your list.';
  if (search.length < playersOnLichess.lettersToSearch) {
    return `Nobody on Lichess is named “${search}”. ${typeLetters} to search by how a name starts.`;
  }
  return has(friendsKnown.matching(known, search).friends)
    ? `Showing your list. Nobody else on Lichess has a name starting with “${search}”.`
    : `Nobody in your list or on Lichess has a name starting with “${search}”.`;
};

type ListSaid = {readonly list: string; readonly typeMore: string};

const listSaid = (known: FriendsKnown, search: string): ListSaid => has(friendsKnown.matching(known, search).friends)
  ? {list: 'Showing your list.', typeMore: `${typeLetters} to search all of Lichess too.`}
  : {list: 'Nobody in your list matches.', typeMore: `${typeLetters} to search all of Lichess.`};

const searchSaid = (known: FriendsKnown, search: string, isWritten: boolean): string => {
  if (not(has(search)) || known.listing.type !== 'listed') return '';
  const {list, typeMore} = listSaid(known, search);
  if (search.length < playersOnLichess.shortestName) return `${list} ${typeMore}`;
  if (not(playersOnLichess.canBeSearchedFor(search))) return list;
  return friendsKnown.foundFor(known, search).map(answer => unions.caseOf(answer, {
    found: (): string => foundSaid(known, search),
    notFound: ({why}): string => notFoundSaid[why]
  })).orElse(isWritten ? 'Searching Lichess.' : list);
};

export const useFriendSearch = (): FriendSearchField => {
  const {known, typed, search, isWritten, follow, types, leavesTheSearch} = useContext(FriendsContext);
  const {following, timesFollowed} = known;
  return {
    typed,
    types,
    leavesTheSearch,
    follow,
    said: followingSaid(following) || searchSaid(known, search, isWritten),
    isFollowing: following.type === 'asking',
    needsApproval: following.type === 'needsApproval',
    timesFollowed
  };
};
