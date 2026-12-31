import {nothing, some} from '@ryandur/sand';
import {useOtherPlayerActs} from '@components/lichess';
import {lichessPlayers} from '@components/lichess/otherPlayers';
import {friendBook, friendsChange} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

type LichessSearch = QuestionNeeds & {readonly isSearchShown: boolean; readonly search: string};

export const useSearchLichess = ({known, tells, isSearchShown, search}: LichessSearch): void => {
  const {findsPlayers} = useOtherPlayerActs();
  const maySearch = isSearchShown && friendBook.hasList(known) && lichessPlayers.canBeSearchedFor(search);
  useAsking({question: maySearch ? some(search) : nothing(), tells, asks: (hears, leaving, term) => {
    hears(friendsChange.searchStarted());
    findsPlayers(term, leaving)
      .onSuccess(names => hears(friendsChange.searched({finding: {type: 'found', term, names}})))
      .onFailure(why => hears(friendsChange.searched({finding: {type: 'notFound', term, why}})));
  }});
};
