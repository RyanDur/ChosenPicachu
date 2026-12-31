import {has, maybe} from '@ryandur/sand';
import {useOtherPlayerActs} from '@components/lichess';
import {friendBook, friendsChange} from '../friendBook';
import type {QuestionNeeds} from './questionNeeds';
import {useAsking} from './useAsking';

export const useAskForStatuses = ({known, tells, names}: QuestionNeeds & {readonly names: readonly string[]}): void => {
  const {seesFriends} = useOtherPlayerActs();
  const yetToSee = friendBook.yetToSee(known, names);
  useAsking({question: maybe(has(yetToSee) ? yetToSee.join() : undefined), tells, asks: (hears, leaving) => {
    seesFriends(yetToSee, leaving)
      .onSuccess(now => hears(friendsChange.seen({names: yetToSee, now})))
      .onFailure(why => hears(friendsChange.notSeen({why})));
  }});
};
