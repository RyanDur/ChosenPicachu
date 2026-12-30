import {maybe, Maybe, not} from '@ryandur/sand';
import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {lichessIds} from '@components/lichess';
import type {Friend, FriendList} from '@components/lichess/otherPlayers';
import type {FriendsChange, MissingFriendsReason} from './friendsChange';

export type Listing =
  | {readonly type: 'asking'}
  | {readonly type: 'listed'; readonly listed: FriendList}
  | {readonly type: 'notListed'; readonly why: MissingFriendsReason};

const atFirst: Listing = {type: 'asking'};

const nobody: FriendList = {friends: [], isWhole: false};

const inSmallLetters = (words: string): string => words.toLowerCase();

const of = (listing: Listing): FriendList =>
  unions.someCaseOf(listing, {listed: ({listed}): FriendList => listed}).orElse(nobody);

const matching = (listing: Listing, search: string): FriendList => {
  const {friends, isWhole} = of(listing);
  return {friends: friends.filter(({name}) => inSmallLetters(name).includes(inSmallLetters(search))), isWhole};
};

const named = (listing: Listing, name: string): Maybe<Friend> =>
  maybe(of(listing).friends.find(friend => lichessIds.areSame(friend.name, name)));

const withFirst = (listing: Listing, friend: Friend): Listing => unions.someCaseOf(listing, {
  listed: ({listed: {friends, isWhole}}): Listing => ({type: 'listed', listed: {
    friends: [friend, ...friends.filter(({name}) => not(lichessIds.areSame(name, friend.name)))], isWhole
  }})
}).orElse(listing);

const reduce = reducers.fromSome<Listing, FriendsChange>({
  asked: (): Listing => atFirst,
  listed: (_, {listed}): Listing => ({type: 'listed', listed}),
  notListed: (_, {why}): Listing => ({type: 'notListed', why})
});

export const friendList = {atFirst, reduce, of, matching, named, withFirst};
