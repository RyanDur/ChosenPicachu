import {Maybe, nothing, some} from '@ryandur/sand';
import {ReadFailure, useOtherPlayerActs} from '@components/lichess';
import type {Friend} from '@components/lichess/otherPlayers';
import {useIsPhone} from '@page/pageWindow';
import {friendBook, FriendsChange, friendsChange, LastGame} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

const readFailureChanges: Record<ReadFailure | 'signedOut', (friend: string) => Maybe<FriendsChange>> = {
  unreadable: friend => some(friendsChange.heard({friend, lastPlayed: {type: 'unreadable'}})),
  busy: () => some(friendsChange.stoppedAsking({why: 'busy'})),
  silent: () => some(friendsChange.stoppedAsking({why: 'silent'})),
  signInEnded: nothing,
  signedOut: nothing
};

type LastGamesQuestion = QuestionNeeds & {readonly shown: readonly Friend[]};

export const useAskForLastGames = ({known, tells, shown}: LastGamesQuestion): void => {
  const {lastPlayedWith} = useOtherPlayerActs();
  const isPhone = useIsPhone();
  const question = isPhone ? nothing() : friendBook.nextWithoutLastGame(known, shown);
  useAsking({question, tells, asks: (hears, leaving, friend) => {
    lastPlayedWith(friend, leaving)
      .onSuccess(played => hears(friendsChange.heard({friend, lastPlayed: played
        .map((at): LastGame => ({type: 'played', at})).orElse({type: 'never'})})))
      .onFailure(why => readFailureChanges[why](friend).map(hears));
  }});
};
