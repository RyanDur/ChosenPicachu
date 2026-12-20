import {maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {Friend, FriendsListed, Now, NowByName, WhyNoFriends, WhyNotKnown, WhyNotSeen} from '../lichess';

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

export type FriendsKnown = {
  readonly player: string;
  readonly listing: Listing;
  readonly lastPlayed: ReadonlyMap<string, LastPlayed>;
  readonly whyStopped: Maybe<WhyStopped>;
  readonly seen: ReadonlyMap<string, Seen>;
  readonly whyNotSeen: Maybe<WhyNotSeen>;
  readonly latestWhy: Maybe<WhyUnanswered>;
};

export type Change =
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly listed: FriendsListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
  | {readonly type: 'heard'; readonly friend: string; readonly lastPlayed: LastPlayed}
  | {readonly type: 'stoppedAsking'; readonly why: WhyStopped}
  | {readonly type: 'seen'; readonly names: readonly string[]; readonly now: NowByName}
  | {readonly type: 'notSeen'; readonly why: WhyNotSeen}
  | {readonly type: 'tabLeft'};

export type FriendsChange = {readonly player: string; readonly change: Change};

const nobody: FriendsListed = {friends: [], isWhole: false};

const nobodySeen = (): Pick<FriendsKnown, 'seen' | 'whyNotSeen'> => ({seen: new Map(), whyNotSeen: nothing()});

const atFirst = (player: string): FriendsKnown => ({
  player, listing: {type: 'asking'}, lastPlayed: new Map(), whyStopped: nothing(), latestWhy: nothing(), ...nobodySeen()
});

const about = (held: FriendsKnown, player: string): FriendsKnown =>
  held.player === player ? held : atFirst(player);

const reduce = (held: FriendsKnown, {player, change}: FriendsChange): FriendsKnown => {
  const known = about(held, player);
  return unions.caseOf(change, 'type', {
    asked: (): FriendsKnown => ({...known, listing: {type: 'asking'}, whyStopped: nothing()}),
    listed: ({listed}): FriendsKnown => ({...known, listing: {type: 'listed', listed}}),
    notListed: ({why}): FriendsKnown => ({...known, listing: {type: 'notListed', why}}),
    heard: ({friend, lastPlayed}): FriendsKnown =>
      ({...known, lastPlayed: new Map([...known.lastPlayed, [friend, lastPlayed]])}),
    stoppedAsking: ({why}): FriendsKnown => ({...known, whyStopped: some(why), latestWhy: some(why)}),
    seen: ({names, now}): FriendsKnown => ({...known, seen: new Map([
      ...known.seen, ...names.map((name): [string, Seen] => [name, maybe<Seen>(now.get(name)).orElse('notKnown')])
    ])}),
    notSeen: ({why}): FriendsKnown => ({...known, whyNotSeen: some(why), latestWhy: some(why)}),
    tabLeft: (): FriendsKnown => ({...known, ...nobodySeen()})
  });
};

const listedIn = ({listing}: FriendsKnown): FriendsListed =>
  unions.someCaseOf(listing, 'type', {listed: ({listed}): FriendsListed => listed}).orElse(nobody);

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
  tabLeft: (): Change => ({type: 'tabLeft'})
};
