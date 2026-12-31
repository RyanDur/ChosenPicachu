import {useContext} from 'react';
import {friendBook} from './friendBook';
import {FriendsContext} from './friendsContext';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly friendNamed: (typed: string) => {readonly friend: string; readonly isListed: boolean};
};

export const useListedFriends = (): ListedFriends => {
  const {known} = useContext(FriendsContext);
  const {friends, isWhole} = friendBook.listed(known);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    friendNamed: typed => friendBook.named(known, typed)
      .map(({name}) => ({friend: name, isListed: true}))
      .orElse({friend: typed, isListed: false})
  };
};
