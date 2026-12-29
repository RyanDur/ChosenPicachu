import {useContext} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {lichessIds} from '@components/lichess';
import {friendsKnown} from './friendsKnown';
import {FriendsContext} from './friendsContext';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly listedAs: (friend: string) => Maybe<string>;
};

export const useListedFriends = (): ListedFriends => {
  const {friends, isWhole} = friendsKnown.listedIn(useContext(FriendsContext).known);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    listedAs: friend => maybe(friends.find(({name}) => lichessIds.of(name) === lichessIds.of(friend)))
      .map(({name}) => name)
  };
};
