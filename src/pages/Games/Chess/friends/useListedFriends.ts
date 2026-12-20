import {useContext} from 'react';
import {lichessIds} from '../lichess';
import {friendsKnown} from './friendsKnown';
import {TheFriends} from './theFriends';

type ListedFriends = {readonly isListed: (friend: string) => boolean};

export const useListedFriends = (): ListedFriends => {
  const {friends} = friendsKnown.listedIn(useContext(TheFriends).known);
  return {
    isListed: friend => friends.some(({name}) => lichessIds.of(name) === lichessIds.of(friend))
  };
};
