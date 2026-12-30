import {useContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {friendList} from './friendBook';
import {FriendsContext} from './friendsContext';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly listedAs: (friend: string) => Maybe<string>;
};

export const useListedFriends = (): ListedFriends => {
  const {listing} = useContext(FriendsContext).known;
  const {friends, isWhole} = friendList.of(listing);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    listedAs: friend => friendList.named(listing, friend).map(({name}) => name)
  };
};
