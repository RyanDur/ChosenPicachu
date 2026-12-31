import {useHydration} from '@components';
import {useOtherPlayerActs, usePlayer} from '@components/lichess';
import type {FriendListFailure} from '@components/lichess/otherPlayers';
import {useNewGame} from '../../../chessAddress';
import {friendBook, friendsChange, MissingFriendsReason} from '../friendBook';
import {useFriendsPlace} from '../useFriendsPlace';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

const missingFriendsReasons: Record<FriendListFailure | 'signedOut', MissingFriendsReason> = {
  busy: 'busy',
  notPermitted: 'notPermitted',
  silent: 'silent',
  signInEnded: 'silent',
  signedOut: 'silent'
};

export const useAskForList = ({known, tells}: QuestionNeeds): void => {
  const {friendsPermission} = usePlayer();
  const {listsFriends} = useOtherPlayerActs();
  const {isShown} = useFriendsPlace();
  const {players} = useNewGame();
  const hydrated = useHydration();
  const mayAsk = hydrated && friendsPermission('follow:read') === 'given';
  const newGameQuestion = players === '2' ? 'who to play' : '';
  const question = isShown ? 'who they follow' : newGameQuestion;
  useAsking({question: mayAsk ? question : '', tells, asks: (hears, leaving) => {
    if (friendBook.friends(known).isWhole) return;
    hears(friendsChange.asked());
    listsFriends(leaving)
      .onSuccess(listed => hears(friendsChange.listed({listed})))
      .onFailure(why => hears(friendsChange.notListed({why: missingFriendsReasons[why]})));
  }});
};
