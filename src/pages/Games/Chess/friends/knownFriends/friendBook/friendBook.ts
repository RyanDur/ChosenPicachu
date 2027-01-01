import {has, maybe, Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {lichessIds} from '@components/lichess';
import {Friend, FriendList, lichessPlayers, PresenceFailure} from '@components/lichess/otherPlayers';
import {FollowAttempt, followAttempt} from './followAttempt';
import {friendList, Listing} from './friendList';
import type {Finding, FriendsChange, StopReason} from './friendsChange';
import {LastGameAnswer, LastGames, lastGames} from './lastGames';
import {playerSearch} from './playerSearch';
import {FriendStatus, Presences, presences} from './presences';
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

type MissingAnswers = {
  readonly questions: readonly FriendsQuestion[];
  readonly why: StopReason | PresenceFailure;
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
  const withFriend: FriendBook = {...known, listing: friendList.withFirst(known.listing, friend)};
  return unions.someCaseOf(known.following, {
    asking: ({isTypedOver}): FriendBook => ({
      ...withFriend,
      following: {type: 'followed', name},
      ratings: ratings.withoutFailure(known.ratings),
      searchField: isTypedOver ? known.searchField : searchField.clearedByFollow(known.searchField)
    })
  }).orElse(withFriend);
};

const changed = (known: FriendBook, change: FriendsChange): FriendBook =>
  change.type === 'followed' ? followed(known, change.name) : eachPartChanged(known, change);

const reduce = (held: FriendBook, {player, change}: PlayerChange): FriendBook =>
  held.player !== player && followChanges.has(change.type) ? held : changed(about(held, player), change);

const hasList = ({listing}: FriendBook): boolean => listing.type === 'listed';

const listed = ({listing}: FriendBook): FriendList => friendList.of(listing);

const matching = ({listing}: FriendBook, search: string): FriendList => friendList.matching(listing, search);

const named = ({listing}: FriendBook, name: string): Maybe<Friend> => friendList.named(listing, name);

const statusOf = (known: FriendBook, name: string): Maybe<FriendStatus> => presences.of(known.presences, name);

const lastGameWith = (known: FriendBook, name: string): Maybe<LastGameAnswer> => lastGames.of(known.lastGames, name);

const missingAnswers = (known: FriendBook, questionsShown: readonly FriendsQuestion[]): Maybe<MissingAnswers> => {
  const reasons: Record<FriendsQuestion, Maybe<MissingAnswers['why']>> = {
    presence: presences.missingReason(known.presences),
    ratings: ratings.missingReason(known.ratings),
    lastPlayed: lastGames.missingReason(known.lastGames)
  };
  const questions = questionsShown.filter(question => not(reasons[question].isNothing));
  return maybe([...known.unanswered].reverse().find(question => questions.includes(question)))
    .mBind(latest => reasons[latest]).map(why => ({questions, why}));
};

const searchAnswer = ({finding}: FriendBook, search: string): Maybe<Finding> => playerSearch.foundFor(finding, search);

const isOwnName = ({player}: FriendBook, name: string): boolean =>
  maybe(player).map(signedIn => lichessIds.areSame(signedIn, name)).orElse(false);

const namesFound = ({finding}: FriendBook, search: string): readonly string[] =>
  playerSearch.namesFound(finding, search);

const isAnyoneFound = (known: FriendBook, search: string): boolean => has(namesFound(known, search));

const mayFindMore = (known: FriendBook, search: string): boolean =>
  namesFound(known, search).length >= lichessPlayers.mostFound;

const isOwnNameFound = (known: FriendBook, search: string): boolean =>
  namesFound(known, search).some(name => isOwnName(known, name));

const isOnlyOwnNameFound = (known: FriendBook, search: string): boolean => {
  const names = namesFound(known, search);
  return has(names) && names.every(name => isOwnName(known, name));
};

const isListed = (known: FriendBook, name: string): boolean => not(named(known, name).isNothing);

const notFollowedYet = (known: FriendBook, search: string): readonly string[] =>
  namesFound(known, search).filter(name => not(isListed(known, name)) && not(isOwnName(known, name)));

const ratingOf = (known: FriendBook, name: string): Friend => ratings.of(known.ratings, name)
  .or(() => named(known, name))
  .orElse({name, rapid: 'notKnown'});

const yetToSee = (known: FriendBook, names: readonly string[]): readonly string[] =>
  presences.yetToSee(known.presences, names);

const nextWithoutLastGame = (known: FriendBook, shown: readonly Friend[]): Maybe<string> =>
  lastGames.nextToAskAbout(known.lastGames, shown);

const yetToRate = (known: FriendBook, found: readonly string[]): readonly string[] => {
  const followedUnrated = listed(known).friends.filter(({rapid}) => rapid === 'notKnown');
  return ratings.yetToRate(known.ratings, [...found, ...followedUnrated.map(({name}) => name)]);
};

const told = (change: FriendsChange, player?: string): PlayerChange => ({player, change});

export const friendBook = {
  atFirst, about, told, reduce,
  hasList, listed, matching, named,
  statusOf, lastGameWith, ratingOf,
  searchAnswer, isAnyoneFound, mayFindMore, isOwnNameFound, isOnlyOwnNameFound, notFollowedYet,
  missingAnswers,
  yetToSee, yetToRate, nextWithoutLastGame
};
