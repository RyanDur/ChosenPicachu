import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {lichessIds, type ReadFailure} from '@components/lichess';
import type {
  Friend, FriendList, Presence, FriendPresences, RatedPlayers, FriendListFailure, FollowFailure, SearchFailure,
  PresenceFailure
} from '@components/lichess/otherPlayers';

export type MissingFriendsReason = Exclude<FriendListFailure, 'signInEnded'>;

export type StopReason = Exclude<ReadFailure, 'unreadable' | 'signInEnded'>;
export type UnansweredReason = StopReason | PresenceFailure;

type Listing =
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly listed: FriendList}
  | {readonly type: 'notListed'; readonly why: MissingFriendsReason};

export type LastGame =
  | {readonly type: 'played'; readonly at: number}
  | {readonly type: 'never'}
  | {readonly type: 'unreadable'};

export type FriendStatus = Presence | 'notKnown';

export type Finding =
  | {readonly type: 'found'; readonly term: string; readonly names: readonly string[]}
  | {readonly type: 'notFound'; readonly term: string; readonly why: SearchFailure};

export type UnaddedReason = Exclude<FollowFailure, 'signInEnded' | 'notPermitted'>;

type RefusalReason = FollowFailure | 'signedOut';

export type FollowAttempt =
  | {readonly type: 'nobody'}
  | {readonly type: 'needsApproval'}
  | {readonly type: 'asking'; readonly name: string; readonly isTypedOver: boolean}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'notAdded'; readonly name: string; readonly why: UnaddedReason};

export type FriendsQuestion = 'presence' | 'ratings' | 'lastPlayed';

type SearchField = {readonly visit: string; readonly unwritten?: string; readonly writing?: string};

export type FriendBook = {
  readonly player?: string;
  readonly listing: Listing;
  readonly lastPlayed: ReadonlyMap<string, LastGame>;
  readonly stopReason: Maybe<StopReason>;
  readonly seen: ReadonlyMap<string, FriendStatus>;
  readonly presenceFailure: Maybe<PresenceFailure>;
  readonly unanswered: readonly FriendsQuestion[];
  readonly finding: Maybe<Finding>;
  readonly rated: RatedPlayers;
  readonly ratingFailure: Maybe<SearchFailure>;
  readonly following: FollowAttempt;
  readonly timesFollowed: number;
  readonly searchField: SearchField;
};

export type Change =
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly listed: FriendList}
  | {readonly type: 'notListed'; readonly why: MissingFriendsReason}
  | {readonly type: 'heard'; readonly friend: string; readonly lastPlayed: LastGame}
  | {readonly type: 'stoppedAsking'; readonly why: StopReason}
  | {readonly type: 'seen'; readonly names: readonly string[]; readonly now: FriendPresences}
  | {readonly type: 'notSeen'; readonly why: PresenceFailure}
  | {readonly type: 'searchStarted'}
  | {readonly type: 'searched'; readonly finding: Finding}
  | {readonly type: 'rated'; readonly rated: RatedPlayers}
  | {readonly type: 'notRated'; readonly why: SearchFailure}
  | {readonly type: 'followApprovalNeeded'}
  | {readonly type: 'followAsked'; readonly name: string}
  | {readonly type: 'followRefused'; readonly name: string; readonly why: RefusalReason}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'typed'; readonly text: string}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly written: string}
  | {readonly type: 'searchWritten'; readonly search: string}
  | {readonly type: 'tabLeft'};

export type FriendsChange = {readonly player?: string; readonly change: Change};

const nobody: FriendList = {friends: [], isWhole: false};

const newest = ({unanswered}: FriendBook, question: FriendsQuestion): readonly FriendsQuestion[] =>
  [...unanswered.filter(asked => asked !== question), question];

const nobodySeen = (): Pick<FriendBook, 'seen' | 'presenceFailure'> => ({seen: new Map(), presenceFailure: nothing()});

const nobodyFollowed: FollowAttempt = {type: 'nobody'};

const nothingSearched = (): Pick<
  FriendBook, 'finding' | 'rated' | 'ratingFailure' | 'following' | 'timesFollowed'
> => ({finding: nothing(), rated: new Map(), ratingFailure: nothing(), following: nobodyFollowed, timesFollowed: 0});

const atFirst = (player?: string): FriendBook => ({
  player, listing: {type: 'asking'}, lastPlayed: new Map(), stopReason: nothing(), unanswered: [],
  searchField: {visit: ''},
  ...nobodySeen(), ...nothingSearched()
});

const about = (held: FriendBook, player?: string): FriendBook =>
  held.player === player ? held : atFirst(player);

const inSmallLetters = (words: string): string => words.toLowerCase();

const isNamed = (name: string) => (other: {readonly name: string}): boolean =>
  lichessIds.of(other.name) === lichessIds.of(name);

const isThePlayer = ({player}: FriendBook, name: string): boolean =>
  maybe(player).map(signedIn => isNamed(signedIn)({name})).orElse(false);

const withTheNewFriend = (known: FriendBook, name: string): FriendBook => {
  const friend: Friend = maybe(known.rated.get(name)).orElse({name, rapid: 'notKnown'});
  return {...known, listing: unions.someCaseOf(known.listing, {
    listed: ({listed: {friends, isWhole}}): Listing =>
      ({type: 'listed', listed: {friends: [friend, ...friends.filter(other => not(isNamed(name)(other)))], isWhole}})
  }).orElse(known.listing)};
};

const followed = (known: FriendBook, name: string): FriendBook => ({
  ...withTheNewFriend(known, name),
  ...unions.someCaseOf(known.following, {
    asking: ({isTypedOver}): Partial<FriendBook> => ({
      following: {type: 'followed', name}, ratingFailure: nothing(),
      ...not(isTypedOver) && {
        timesFollowed: known.timesFollowed + 1, searchField: {...known.searchField, unwritten: ''}
      }
    })
  }).orElse({})
});

const keptThroughItsOwnWrite = ({unwritten, writing}: SearchField, written: string): Pick<SearchField, 'unwritten'> =>
  writing === written ? {unwritten} : {};

const afterARefusal: Record<RefusalReason, (name: string) => FollowAttempt> = {
  notPermitted: () => ({type: 'needsApproval'}),
  busy: name => ({type: 'notAdded', name, why: 'busy'}),
  tooManyLately: name => ({type: 'notAdded', name, why: 'tooManyLately'}),
  listFull: name => ({type: 'notAdded', name, why: 'listFull'}),
  notAdded: name => ({type: 'notAdded', name, why: 'notAdded'}),
  silent: name => ({type: 'notAdded', name, why: 'silent'}),
  signInEnded: () => nobodyFollowed,
  signedOut: () => nobodyFollowed
};

const answersAFollow: ReadonlySet<Change['type']> = new Set<Change['type']>([
  'followApprovalNeeded', 'followAsked', 'followRefused', 'followed'
]);

const changed = reducers.from<FriendBook, Change>({
  asked: (known): FriendBook => ({...known, listing: {type: 'asking'}, stopReason: nothing()}),
  listed: (known, {listed}): FriendBook => ({...known, listing: {type: 'listed', listed}}),
  notListed: (known, {why}): FriendBook => ({...known, listing: {type: 'notListed', why}}),
  heard: (known, {friend, lastPlayed}): FriendBook =>
    ({...known, lastPlayed: new Map([...known.lastPlayed, [friend, lastPlayed]])}),
  stoppedAsking: (known, {why}): FriendBook =>
    ({...known, stopReason: some(why), unanswered: newest(known, 'lastPlayed')}),
  seen: (known, {names, now}): FriendBook => ({...known, seen: new Map([
    ...known.seen, ...names.map((name): [string, FriendStatus] =>
      [name, maybe<FriendStatus>(now.get(name)).orElse('notKnown')])
  ])}),
  notSeen: (known, {why}): FriendBook =>
    ({...known, presenceFailure: some(why), unanswered: newest(known, 'presence')}),
  searchStarted: (known): FriendBook => ({...known, finding: nothing()}),
  searched: (known, {finding}): FriendBook => ({...known, finding: some(finding)}),
  rated: (known, {rated}): FriendBook => ({...known, rated: new Map([...known.rated, ...rated])}),
  notRated: (known, {why}): FriendBook => ({...known, ratingFailure: some(why), unanswered: newest(known, 'ratings')}),
  followApprovalNeeded: (known): FriendBook => ({...known, following: {type: 'needsApproval'}}),
  followAsked: (known, {name}): FriendBook => ({...known, following: {type: 'asking', name, isTypedOver: false}}),
  followRefused: (known, {name, why}): FriendBook => ({...known, following: afterARefusal[why](name)}),
  followed: (known, {name}): FriendBook => followed(known, name),
  typed: (known, {text}): FriendBook => ({
    ...known, searchField: {...known.searchField, unwritten: text},
    following: unions.someCaseOf(known.following, {
      asking: (asking): FollowAttempt => ({...asking, isTypedOver: true})
    }).orElse(nobodyFollowed)
  }),
  addressChanged: (known, {visit, written}): FriendBook =>
    ({...known, searchField: {visit, ...keptThroughItsOwnWrite(known.searchField, written)}}),
  searchWritten: (known, {search}): FriendBook => ({...known, searchField: {...known.searchField, writing: search}}),
  tabLeft: (known): FriendBook => ({...known, ...nobodySeen(), ...nothingSearched()})
});

const reduce = (held: FriendBook, {player, change: friendChange}: FriendsChange): FriendBook =>
  held.player !== player && answersAFollow.has(friendChange.type) ? held : changed(about(held, player), friendChange);

const listedIn = ({listing}: FriendBook): FriendList =>
  unions.someCaseOf(listing, {listed: ({listed}): FriendList => listed}).orElse(nobody);

const matching = (known: FriendBook, search: string): FriendList => {
  const {friends, isWhole} = listedIn(known);
  return {friends: friends.filter(({name}) => inSmallLetters(name).includes(inSmallLetters(search))), isWhole};
};

const foundFor = ({finding}: FriendBook, search: string): Maybe<Finding> =>
  finding.mBind(answer => answer.term === search ? some(answer) : nothing());

const namesFound = (known: FriendBook, search: string): readonly string[] => foundFor(known, search)
  .mBind(answer => unions.someCaseOf(answer, {found: ({names}): readonly string[] => names})).orElse([]);

const notFollowedYet = (known: FriendBook, search: string): readonly Friend[] => {
  const {friends} = listedIn(known);
  return namesFound(known, search)
    .filter(name => not(friends.some(isNamed(name))) && not(isThePlayer(known, name)))
    .map((name): Friend => maybe(known.rated.get(name)).orElse({name, rapid: 'notKnown'}));
};

const foundThePlayer = (known: FriendBook, search: string): boolean =>
  namesFound(known, search).some(name => isThePlayer(known, name));

const onlyFoundThePlayer = (known: FriendBook, search: string): boolean => {
  const names = namesFound(known, search);
  return has(names) && names.every(name => isThePlayer(known, name));
};

const ratingOf = (known: FriendBook, name: string): Friend => maybe(known.rated.get(name))
  .or(() => maybe(listedIn(known).friends.find(isNamed(name))))
  .orElse({name, rapid: 'notKnown'});

const yetToRate = (known: FriendBook, found: readonly Friend[]): readonly string[] => {
  const followedUnrated = listedIn(known).friends.filter(({rapid}) => rapid === 'notKnown');
  return known.ratingFailure.either(() => [], () => [...found, ...followedUnrated]
    .map(({name}) => name).filter(name => not(known.rated.has(name))));
};

const nextToAskAbout = ({lastPlayed, stopReason}: FriendBook, shown: readonly Friend[]): Maybe<string> =>
  stopReason.either(
    () => nothing(),
    () => maybe(shown.find(({name}) => not(lastPlayed.has(name)))).map(({name}) => name)
  );

const yetToSee = ({seen, presenceFailure}: FriendBook, shown: readonly Friend[]): readonly string[] =>
  presenceFailure.either(
    () => [],
    () => shown.map(({name}) => name).filter(name => not(seen.has(name)))
  );

const change = actions.creatorsOf<Change>();

export const friendBook = {
  atFirst,
  about,
  reduce,
  listedIn,
  matching,
  foundFor,
  namesFound,
  foundThePlayer,
  onlyFoundThePlayer,
  notFollowedYet,
  ratingOf,
  yetToRate,
  nextToAskAbout,
  yetToSee,
  told: (friendChange: Change, player?: string): FriendsChange => ({player, change: friendChange}),
  asked: change('asked'),
  listed: change('listed'),
  notListed: change('notListed'),
  heard: change('heard'),
  stoppedAsking: change('stoppedAsking'),
  seen: change('seen'),
  notSeen: change('notSeen'),
  searchStarted: change('searchStarted'),
  searched: change('searched'),
  rated: change('rated'),
  notRated: change('notRated'),
  followApprovalNeeded: change('followApprovalNeeded'),
  followAsked: change('followAsked'),
  followRefused: change('followRefused'),
  followed: change('followed'),
  typed: change('typed'),
  addressChanged: change('addressChanged'),
  searchWritten: change('searchWritten'),
  tabLeft: change('tabLeft')
};
