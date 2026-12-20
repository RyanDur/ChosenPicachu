import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {Friend, FriendsListed, WhyNoFriends} from '../lichess';

export type WhyMissing = Exclude<WhyNoFriends, 'signInEnded'>;

type Listing = {readonly type: 'asking'} | {readonly type: 'listed'; readonly listed: FriendsListed} | {
  readonly type: 'notListed';
  readonly why: WhyMissing;
};

export type LastPlayed =
  | {readonly type: 'played'; readonly at: number; readonly heardAt: number}
  | {readonly type: 'never'}
  | {readonly type: 'unreadable'};

export type FriendsKnown = {
  readonly player: string;
  readonly listing: Listing;
  readonly lastPlayed: ReadonlyMap<string, LastPlayed>;
  readonly stoppedAsking: boolean;
};

export type Change =
  | {readonly type: 'asked'}
  | {readonly type: 'listed'; readonly listed: FriendsListed}
  | {readonly type: 'notListed'; readonly why: WhyMissing}
  | {readonly type: 'heard'; readonly friend: string; readonly lastPlayed: LastPlayed}
  | {readonly type: 'stoppedAsking'};

export type FriendsChange = {readonly player: string; readonly change: Change};

const nobody: FriendsListed = {friends: [], isWhole: false};

const nothingKnown = (player: string): FriendsKnown =>
  ({player, listing: {type: 'asking'}, lastPlayed: new Map(), stoppedAsking: false});

const about = (held: FriendsKnown, player: string): FriendsKnown =>
  held.player === player ? held : nothingKnown(player);

const reduce = (held: FriendsKnown, {player, change}: FriendsChange): FriendsKnown => {
  const known = about(held, player);
  return unions.caseOf(change, 'type', {
    asked: (): FriendsKnown => ({...known, listing: {type: 'asking'}}),
    listed: ({listed}): FriendsKnown => ({...known, listing: {type: 'listed', listed}}),
    notListed: ({why}): FriendsKnown => ({...known, listing: {type: 'notListed', why}}),
    heard: ({friend, lastPlayed}): FriendsKnown =>
      ({...known, lastPlayed: new Map([...known.lastPlayed, [friend, lastPlayed]])}),
    stoppedAsking: (): FriendsKnown => ({...known, stoppedAsking: true})
  });
};

const listedIn = ({listing}: FriendsKnown): FriendsListed =>
  unions.someCaseOf(listing, 'type', {listed: ({listed}): FriendsListed => listed}).orElse(nobody);

const nextToAskAbout = ({lastPlayed, stoppedAsking}: FriendsKnown, shown: readonly Friend[]): Maybe<string> =>
  stoppedAsking
    ? nothing()
    : maybe(shown.find(({name}) => not(lastPlayed.has(name)))).map(({name}) => name);

export const friendsKnown = {
  nothingKnown,
  about,
  reduce,
  listedIn,
  nextToAskAbout,
  told: (player: string, change: Change): FriendsChange => ({player, change}),
  asked: (): Change => ({type: 'asked'}),
  listed: (listed: FriendsListed): Change => ({type: 'listed', listed}),
  notListed: (why: WhyMissing): Change => ({type: 'notListed', why}),
  heard: (friend: string, lastPlayed: LastPlayed): Change => ({type: 'heard', friend, lastPlayed}),
  stoppedAsking: (): Change => ({type: 'stoppedAsking'})
};
