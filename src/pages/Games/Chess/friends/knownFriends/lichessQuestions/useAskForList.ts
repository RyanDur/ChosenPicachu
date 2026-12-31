import {nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import {useOtherPlayerActs} from '@components/lichess';
import type {FriendListFailure} from '@components/lichess/otherPlayers';
import {useNewGame} from '../../../chessAddress';
import {friendBook, friendsChange, MissingFriendsReason} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

const missingFriendsReasons: Record<FriendListFailure | 'signedOut', MissingFriendsReason> = {
  busy: 'busy',
  notPermitted: 'notPermitted',
  silent: 'silent',
  signInEnded: 'silent',
  signedOut: 'silent'
};

type ListQuestion = QuestionNeeds & {readonly mayReadFollows: boolean; readonly isTabShown: boolean};

type AskedFrom = 'friendsTab' | 'newGame';

export const useAskForList = ({known, tells, mayReadFollows, isTabShown}: ListQuestion): void => {
  const {listsFriends} = useOtherPlayerActs();
  const {players} = useNewGame();
  const hydrated = useHydration();
  const fromNewGame = players === '2' ? some<AskedFrom>('newGame') : nothing();
  const askedFrom = isTabShown ? some<AskedFrom>('friendsTab') : fromNewGame;
  useAsking({question: hydrated && mayReadFollows ? askedFrom : nothing(), tells, asks: (hears, leaving) => {
    if (friendBook.listed(known).isWhole) return;
    hears(friendsChange.asked());
    listsFriends(leaving)
      .onSuccess(listed => hears(friendsChange.listed({listed})))
      .onFailure(why => hears(friendsChange.notListed({why: missingFriendsReasons[why]})));
  }});
};
