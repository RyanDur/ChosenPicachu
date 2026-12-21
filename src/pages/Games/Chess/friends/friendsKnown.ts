import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {
  type Friend, type FriendsListed, lichessIds, type Now, type NowByName, type RatedByName, type WhyNoFriends,
  type WhyNotFollowed, type WhyNotFound, type WhyNotKnown, type WhyNotSeen
} from '../lichess';

export type WhyMissing = Exclude<WhyNoFriends, 'signInEnded'>;

export type WhyStopped = Exclude<WhyNotKnown, 'unreadable' | 'signInEnded'>;
export type WhyUnanswered = WhyStopped | WhyNotSeen;

type Listing = {readonly type: 'asking'} | {readonly type: 'listed'; readonly listed: FriendsListed} | {
  readonly type: 'notListed';
  readonly why: WhyMissing;
};

export type LastPlayed =
  | {readonly type: 'played'; readonly at: number}
  | {readonly type: 'never'}
  | {readonly type: 'unreadable'};

export type Seen = Now | 'notKnown';

export type Finding =
  | {readonly type: 'found'; readonly term: string; readonly names: readonly string[]}
  | {readonly type: 'notFound'; readonly term: string; readonly why: WhyNotFound};

export type WhyNotAdded = Exclude<WhyNotFollowed, 'signInEnded' | 'notPermitted'>;

export type Following =
  | {readonly type: 'nobody'}
  | {readonly type: 'needsApproval'}
  | {readonly type: 'asking'; readonly name: string; readonly isTypedOver: boolean}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'notAdded'; readonly name: string; readonly why: WhyNotAdded};

export type Question = 'whoIsOnline' | 'ratings' | 'lastPlayed';

type SearchField = {readonly visit: string; readonly unwritten?: string; readonly writing?: string};

export type FriendsKnown = {
  readonly player: string;
  readonly listing: Listing;
  readonly lastPlayed: ReadonlyMap<string, LastPlayed>;
  readonly whyStopped: Maybe<WhyStopped>;
  readonly seen: ReadonlyMap<string, Seen>;
  readonly whyNotSeen: Maybe<WhyNotSeen>;
  readonly unanswered: readonly Question[];
  readonly finding: Maybe<Finding>;
  readonly rated: RatedByName;
  readonly whyNotRated: Maybe<WhyNotFound>;
  readonly following: Following;
  readonly timesFollowed: number;
  readonly searchField: SearchField;
};

export type Change =
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly listed: FriendsListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
  | {readonly type: 'heard'; readonly friend: string; readonly lastPlayed: LastPlayed}
  | {readonly type: 'stoppedAsking'; readonly why: WhyStopped}
  | {readonly type: 'seen'; readonly names: readonly string[]; readonly now: NowByName}
  | {readonly type: 'notSeen'; readonly why: WhyNotSeen}
  | {readonly type: 'searching'}
  | {readonly type: 'searched'; readonly finding: Finding}
  | {readonly type: 'rated'; readonly rated: RatedByName}
  | {readonly type: 'notRated'; readonly why: WhyNotFound}
  | {readonly type: 'following'; readonly following: Following}
  | {readonly type: 'followed'; readonly name: string}
  | {readonly type: 'typed'; readonly text: string}
  | {readonly type: 'addressChanged'; readonly visit: string; readonly written: string}
  | {readonly type: 'searchWritten'; readonly search: string}
  | {readonly type: 'tabLeft'};

export type FriendsChange = {readonly player: string; readonly change: Change};

const nobody: FriendsListed = {friends: [], isWhole: false};

const newest = ({unanswered}: FriendsKnown, question: Question): readonly Question[] =>
  [...unanswered.filter(asked => asked !== question), question];

const nobodySeen = (): Pick<FriendsKnown, 'seen' | 'whyNotSeen'> => ({seen: new Map(), whyNotSeen: nothing()});

const nobodyFollowed: Following = {type: 'nobody'};

const nothingSearched = (): Pick<
  FriendsKnown, 'finding' | 'rated' | 'whyNotRated' | 'following' | 'timesFollowed'
> => ({finding: nothing(), rated: new Map(), whyNotRated: nothing(), following: nobodyFollowed, timesFollowed: 0});

const atFirst = (player: string): FriendsKnown => ({
  player, listing: {type: 'asking'}, lastPlayed: new Map(), whyStopped: nothing(), unanswered: [],
  searchField: {visit: ''},
  ...nobodySeen(), ...nothingSearched()
});

const about = (held: FriendsKnown, player: string): FriendsKnown =>
  held.player === player ? held : atFirst(player);

const inSmallLetters = (words: string): string => words.toLowerCase();

const isNamed = (name: string) => (other: {readonly name: string}): boolean =>
  lichessIds.of(other.name) === lichessIds.of(name);

const withTheNewFriend = (known: FriendsKnown, name: string): FriendsKnown => {
  const friend: Friend = maybe(known.rated.get(name)).orElse({name, rapid: 'notKnown'});
  return {...known, listing: unions.someCaseOf(known.listing, 'type', {
    listed: ({listed: {friends, isWhole}}): Listing =>
      ({type: 'listed', listed: {friends: [friend, ...friends.filter(other => not(isNamed(name)(other)))], isWhole}})
  }).orElse(known.listing)};
};

const followed = (known: FriendsKnown, name: string): FriendsKnown => ({
  ...withTheNewFriend(known, name),
  ...unions.someCaseOf(known.following, 'type', {
    asking: ({isTypedOver}): Partial<FriendsKnown> => ({
      following: {type: 'followed', name}, whyNotRated: nothing(),
      ...not(isTypedOver) && {timesFollowed: known.timesFollowed + 1, searchField: {...known.searchField, unwritten: ''}}
    })
  }).orElse({})
});

const keptThroughItsOwnWrite = ({unwritten, writing}: SearchField, written: string): Pick<SearchField, 'unwritten'> =>
  writing === written ? {unwritten} : {};

const answersAFollow: ReadonlySet<Change['type']> = new Set<Change['type']>(['following', 'followed']);

const changed = reducers.from<FriendsKnown, Change>({
  asked: (known): FriendsKnown => ({...known, listing: {type: 'asking'}, whyStopped: nothing()}),
  listed: (known, {listed}): FriendsKnown => ({...known, listing: {type: 'listed', listed}}),
  notListed: (known, {why}): FriendsKnown => ({...known, listing: {type: 'notListed', why}}),
  heard: (known, {friend, lastPlayed}): FriendsKnown =>
    ({...known, lastPlayed: new Map([...known.lastPlayed, [friend, lastPlayed]])}),
  stoppedAsking: (known, {why}): FriendsKnown =>
    ({...known, whyStopped: some(why), unanswered: newest(known, 'lastPlayed')}),
  seen: (known, {names, now}): FriendsKnown => ({...known, seen: new Map([
    ...known.seen, ...names.map((name): [string, Seen] => [name, maybe<Seen>(now.get(name)).orElse('notKnown')])
  ])}),
  notSeen: (known, {why}): FriendsKnown =>
    ({...known, whyNotSeen: some(why), unanswered: newest(known, 'whoIsOnline')}),
  searching: (known): FriendsKnown => ({...known, finding: nothing()}),
  searched: (known, {finding}): FriendsKnown => ({...known, finding: some(finding)}),
  rated: (known, {rated}): FriendsKnown => ({...known, rated: new Map([...known.rated, ...rated])}),
  notRated: (known, {why}): FriendsKnown => ({...known, whyNotRated: some(why), unanswered: newest(known, 'ratings')}),
  following: (known, {following}): FriendsKnown => ({...known, following}),
  followed: (known, {name}): FriendsKnown => followed(known, name),
  typed: (known, {text}): FriendsKnown => ({
    ...known, searchField: {...known.searchField, unwritten: text},
    following: unions.someCaseOf(known.following, 'type', {
      asking: (asking): Following => ({...asking, isTypedOver: true})
    }).orElse(nobodyFollowed)
  }),
  addressChanged: (known, {visit, written}): FriendsKnown =>
    ({...known, searchField: {visit, ...keptThroughItsOwnWrite(known.searchField, written)}}),
  searchWritten: (known, {search}): FriendsKnown => ({...known, searchField: {...known.searchField, writing: search}}),
  tabLeft: (known): FriendsKnown => ({...known, ...nobodySeen(), ...nothingSearched()})
});

const reduce = (held: FriendsKnown, {player, change}: FriendsChange): FriendsKnown =>
  held.player !== player && answersAFollow.has(change.type) ? held : changed(about(held, player), change);

const listedIn = ({listing}: FriendsKnown): FriendsListed =>
  unions.someCaseOf(listing, 'type', {listed: ({listed}): FriendsListed => listed}).orElse(nobody);

const matching = (known: FriendsKnown, search: string): FriendsListed => {
  const {friends, isWhole} = listedIn(known);
  return {friends: friends.filter(({name}) => inSmallLetters(name).includes(inSmallLetters(search))), isWhole};
};

const foundFor = ({finding}: FriendsKnown, search: string): Maybe<Finding> =>
  finding.mBind(answer => answer.term === search ? some(answer) : nothing());

const namesFound = (known: FriendsKnown, search: string): readonly string[] => foundFor(known, search)
  .mBind(answer => unions.someCaseOf(answer, 'type', {found: ({names}): readonly string[] => names})).orElse([]);

const notFollowedYet = (known: FriendsKnown, search: string): readonly Friend[] => {
  const {friends} = listedIn(known);
  return namesFound(known, search)
    .filter(name => not(friends.some(isNamed(name))) && not(isNamed(name)({name: known.player})))
    .map((name): Friend => maybe(known.rated.get(name)).orElse({name, rapid: 'notKnown'}));
};

const foundThePlayer = (known: FriendsKnown, search: string): boolean =>
  namesFound(known, search).some(name => isNamed(known.player)({name}));

const onlyFoundThePlayer = (known: FriendsKnown, search: string): boolean => {
  const names = namesFound(known, search);
  return has(names) && names.every(name => isNamed(known.player)({name}));
};

const ratingOf = (known: FriendsKnown, name: string): Friend => maybe(known.rated.get(name))
  .or(() => maybe(listedIn(known).friends.find(isNamed(name))))
  .orElse({name, rapid: 'notKnown'});

const yetToRate = (known: FriendsKnown, found: readonly Friend[]): readonly string[] => {
  const followedUnrated = listedIn(known).friends.filter(({rapid}) => rapid === 'notKnown');
  return known.whyNotRated.either(() => [], () => [...found, ...followedUnrated]
    .map(({name}) => name).filter(name => not(known.rated.has(name))));
};

const nextToAskAbout = ({lastPlayed, whyStopped}: FriendsKnown, shown: readonly Friend[]): Maybe<string> =>
  whyStopped.either(
    () => nothing(),
    () => maybe(shown.find(({name}) => not(lastPlayed.has(name)))).map(({name}) => name)
  );

const yetToSee = ({seen, whyNotSeen}: FriendsKnown, shown: readonly Friend[]): readonly string[] => whyNotSeen.either(
  () => [],
  () => shown.map(({name}) => name).filter(name => not(seen.has(name)))
);

export const friendsKnown = {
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
  told: (player: string, change: Change): FriendsChange => ({player, change}),
  asked: (): Change => ({type: 'asked'}),
  listed: (listed: FriendsListed): Change => ({type: 'listed', listed}),
  notListed: (why: WhyMissing): Change => ({type: 'notListed', why}),
  heard: (friend: string, lastPlayed: LastPlayed): Change => ({type: 'heard', friend, lastPlayed}),
  stoppedAsking: (why: WhyStopped): Change => ({type: 'stoppedAsking', why}),
  seen: (names: readonly string[], now: NowByName): Change => ({type: 'seen', names, now}),
  notSeen: (why: WhyNotSeen): Change => ({type: 'notSeen', why}),
  searching: (): Change => ({type: 'searching'}),
  searched: (finding: Finding): Change => ({type: 'searched', finding}),
  rated: (rated: RatedByName): Change => ({type: 'rated', rated}),
  notRated: (why: WhyNotFound): Change => ({type: 'notRated', why}),
  following: (following: Following): Change => ({type: 'following', following}),
  followed: (name: string): Change => ({type: 'followed', name}),
  typed: (text: string): Change => ({type: 'typed', text}),
  addressChanged: (visit: string, written: string): Change => ({type: 'addressChanged', visit, written}),
  searchWritten: (search: string): Change => ({type: 'searchWritten', search}),
  tabLeft: (): Change => ({type: 'tabLeft'})
};
