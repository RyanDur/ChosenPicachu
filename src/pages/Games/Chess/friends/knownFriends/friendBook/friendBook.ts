import {has, maybe, Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {lichessIds} from '@components/lichess';
import type {Friend} from '@components/lichess/otherPlayers';
import {FollowAttempt, followAttempt} from './followAttempt';
import {friendList, Listing} from './friendList';
import type {Finding, FriendsChange} from './friendsChange';
import {LastGames, lastGames} from './lastGames';
import {playerSearch} from './playerSearch';
import {Presences, presences} from './presences';
import {Ratings, ratings} from './ratings';
import {SearchField, searchField} from './searchField';
import {FriendsQuestion, unansweredQuestions} from './unansweredQuestions';

export type FriendBook = {
  readonly player?: string;
  readonly listing: Listing;
  readonly lastGames: LastGames;
  readonly presences: Presences;
  readonly ratings: Ratings;
  readonly unanswered: readonly FriendsQuestion[];
  readonly finding: Maybe<Finding>;
  readonly following: FollowAttempt;
  readonly searchField: SearchField;
};

type PlayerChange = {readonly player?: string; readonly change: FriendsChange};

const followChanges: ReadonlySet<FriendsChange['type']> = new Set<FriendsChange['type']>([
  'followApprovalNeeded', 'followAsked', 'followRefused', 'followed'
]);

const atFirst = (player?: string): FriendBook => ({
  player,
  listing: friendList.atFirst,
  lastGames: lastGames.atFirst,
  presences: presences.atFirst,
  ratings: ratings.atFirst,
  unanswered: unansweredQuestions.atFirst,
  finding: playerSearch.atFirst,
  following: followAttempt.atFirst,
  searchField: searchField.atFirst
});

const about = (held: FriendBook, player?: string): FriendBook =>
  held.player === player ? held : atFirst(player);

const eachPartChanged = (known: FriendBook, change: FriendsChange): FriendBook => ({
  player: known.player,
  listing: friendList.reduce(known.listing, change),
  lastGames: lastGames.reduce(known.lastGames, change),
  presences: presences.reduce(known.presences, change),
  ratings: ratings.reduce(known.ratings, change),
  unanswered: unansweredQuestions.reduce(known.unanswered, change),
  finding: playerSearch.reduce(known.finding, change),
  following: followAttempt.reduce(known.following, change),
  searchField: searchField.reduce(known.searchField, change)
});

const followed = (known: FriendBook, name: string): FriendBook => {
  const friend: Friend = ratings.of(known.ratings, name).orElse({name, rapid: 'notKnown'});
  const listed: FriendBook = {...known, listing: friendList.withFirst(known.listing, friend)};
  return unions.someCaseOf(known.following, {
    asking: ({isTypedOver}): FriendBook => ({
      ...listed,
      following: {type: 'followed', name},
      ratings: ratings.withoutFailure(known.ratings),
      searchField: isTypedOver ? known.searchField : searchField.clearedByFollow(known.searchField)
    })
  }).orElse(listed);
};

const changed = (known: FriendBook, change: FriendsChange): FriendBook =>
  change.type === 'followed' ? followed(known, change.name) : eachPartChanged(known, change);

const reduce = (held: FriendBook, {player, change}: PlayerChange): FriendBook =>
  held.player !== player && followChanges.has(change.type) ? held : changed(about(held, player), change);

const isOwnName = ({player}: FriendBook, name: string): boolean =>
  maybe(player).map(signedIn => lichessIds.areSame(signedIn, name)).orElse(false);

const namesFound = ({finding}: FriendBook, search: string): readonly string[] =>
  playerSearch.namesFound(finding, search);

const isOwnNameFound = (known: FriendBook, search: string): boolean =>
  namesFound(known, search).some(name => isOwnName(known, name));

const isOnlyOwnNameFound = (known: FriendBook, search: string): boolean => {
  const names = namesFound(known, search);
  return has(names) && names.every(name => isOwnName(known, name));
};

const isListed = ({listing}: FriendBook, name: string): boolean =>
  friendList.named(listing, name).map(() => true).orElse(false);

const notFollowedYet = (known: FriendBook, search: string): readonly Friend[] => namesFound(known, search)
  .filter(name => not(isListed(known, name)) && not(isOwnName(known, name)))
  .map((name): Friend => ratings.of(known.ratings, name).orElse({name, rapid: 'notKnown'}));

const ratingOf = (known: FriendBook, name: string): Friend => ratings.of(known.ratings, name)
  .or(() => friendList.named(known.listing, name))
  .orElse({name, rapid: 'notKnown'});

const yetToRate = (known: FriendBook, found: readonly Friend[]): readonly string[] => {
  const followedUnrated = friendList.of(known.listing).friends.filter(({rapid}) => rapid === 'notKnown');
  return ratings.yetToRate(known.ratings, [...found, ...followedUnrated].map(({name}) => name));
};

const told = (change: FriendsChange, player?: string): PlayerChange => ({player, change});

export const friendBook = {
  atFirst, about, told, reduce, isOwnNameFound, isOnlyOwnNameFound, notFollowedYet, ratingOf, yetToRate
};
