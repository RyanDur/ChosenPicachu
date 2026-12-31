import {has, maybe, not} from '@ryandur/sand';
import {useOtherPlayerActs} from '@components/lichess';
import {useIsPhone} from '@page/pageWindow';
import {friendBook, friendsChange} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

type RatingsQuestion = QuestionNeeds & {readonly areFriendsShown: boolean; readonly found: readonly string[]};

export const useAskForRatings = ({known, tells, areFriendsShown, found}: RatingsQuestion): void => {
  const {ratesPlayers} = useOtherPlayerActs();
  const isPhone = useIsPhone();
  const yetToRate = areFriendsShown && not(isPhone) ? friendBook.yetToRate(known, found) : [];
  useAsking({question: maybe(has(yetToRate) ? yetToRate.join() : undefined), tells, asks: (hears, leaving) => {
    ratesPlayers(yetToRate, leaving)
      .onSuccess(rated => hears(friendsChange.rated({rated})))
      .onFailure(why => hears(friendsChange.notRated({why})));
  }});
};
