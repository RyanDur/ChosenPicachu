import {useOtherPlayerActs} from '@components/lichess';
import {lichessPlayers} from '@components/lichess/otherPlayers';
import {friendBook, friendsChange} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

type LichessSearch = QuestionNeeds & {readonly mayAsk: boolean; readonly search: string};

export const useSearchLichess = ({known, tells, mayAsk, search}: LichessSearch): void => {
  const {findsPlayers} = useOtherPlayerActs();
  const maySearch = mayAsk && friendBook.hasList(known) && lichessPlayers.canBeSearchedFor(search);
  const term = maySearch ? search : '';
  useAsking({question: term, tells, asks: (hears, leaving) => {
    hears(friendsChange.searchStarted());
    findsPlayers(term, leaving)
      .onSuccess(names => hears(friendsChange.searched({finding: {type: 'found', term, names}})))
      .onFailure(why => hears(friendsChange.searched({finding: {type: 'notFound', term, why}})));
  }});
};
