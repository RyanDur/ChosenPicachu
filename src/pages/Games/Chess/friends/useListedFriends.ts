import {useContext} from 'react';
import {lichessIds} from '../lichess';
import {friendsKnown} from './friendsKnown';
import {TheFriends} from './theFriends';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly isListed: (friend: string) => boolean;
};

export const useListedFriends = (): ListedFriends => {
  const {friends, isWhole} = friendsKnown.listedIn(useContext(TheFriends).known);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    isListed: friend => friends.some(({name}) => lichessIds.of(name) === lichessIds.of(friend))
  };
};
