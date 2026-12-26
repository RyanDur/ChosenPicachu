import {useContext} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {lichessIds} from '../lichess';
import {friendsKnown} from './friendsKnown';
import {TheFriends} from './theFriends';

type ListedFriends = {
  readonly names: readonly string[];
  readonly areAllKnown: boolean;
  readonly listedAs: (friend: string) => Maybe<string>;
  readonly wantsTheList: () => void;
};

export const useListedFriends = (): ListedFriends => {
  const {known, wantsTheList} = useContext(TheFriends);
  const {friends, isWhole} = friendsKnown.listedIn(known);
  return {
    names: friends.map(({name}) => name),
    areAllKnown: isWhole,
    listedAs: friend => maybe(friends.find(({name}) => lichessIds.of(name) === lichessIds.of(friend)))
      .map(({name}) => name),
    wantsTheList
  };
};
