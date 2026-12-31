import {useContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {friendBook} from './friendBook';
import {FriendsContext} from './friendsContext';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly listedAs: (friend: string) => Maybe<string>;
};

export const useListedFriends = (): ListedFriends => {
  const {known} = useContext(FriendsContext);
  const {friends, isWhole} = friendBook.friends(known);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    listedAs: friend => friendBook.friendNamed(known, friend).map(({name}) => name)
  };
};
