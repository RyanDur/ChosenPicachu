import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {asked} from '../asked';
import {usePlayer, WhyNoFriends, WhyNotKnown} from '../lichess';
import {friendPages} from './friendPages';
import {Change, friendsKnown, LastPlayed, WhyMissing} from './friendsKnown';
import {TheFriends} from './theFriends';
import {useFriendsAsked} from './useFriendsAsked';

const whyMissing: Record<WhyNoFriends | 'signedOut', WhyMissing> = {
  busy: 'busy',
  notPermitted: 'notPermitted',
  silent: 'silent',
  signInEnded: 'silent',
  signedOut: 'silent'
};

const whenNotKnown: Record<WhyNotKnown | 'signedOut', (friend: string) => Change> = {
  unreadable: friend => friendsKnown.heard(friend, {type: 'unreadable'}),
  busy: () => friendsKnown.stoppedAsking('busy'),
  silent: () => friendsKnown.stoppedAsking('silent'),
  signInEnded: () => friendsKnown.stoppedAsking('signInEnded'),
  signedOut: () => friendsKnown.stoppedAsking('signedOut')
};

export const FriendsContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, friendsPermission, listsFriends, lastPlayedWith} = usePlayer();
  const {isShown, page} = useFriendsAsked();
  const player = signedInAs().orElse('');
  const [held, dispatch] = useReducer(friendsKnown.reduce, friendsKnown.nothingKnown(player));
  const known = friendsKnown.about(held, player);
  const listed = friendsKnown.listedIn(known);
  const mayAsk = isShown && friendsPermission() === 'given';
  const next = mayAsk
    ? friendsKnown.nextToAskAbout(known, friendPages.opened(listed, page).shown).orElse('')
    : '';

  const heardBefore = (leaving: AbortSignal) => (change: Change): void => {
    if (not(leaving.aborted)) dispatch(friendsKnown.told(player, change));
  };

  const asksForTheList = useEffectEvent((leaving: AbortSignal): void => {
    if (listed.isWhole) return;
    const hears = heardBefore(leaving);
    hears(friendsKnown.asked());
    listsFriends(leaving)
      .onSuccess(friends => hears(friendsKnown.listed(friends)))
      .onFailure(why => hears(friendsKnown.notListed(whyMissing[why])));
  });

  const asksWhenTheyPlayed = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    lastPlayedWith(next, leaving)
      .onSuccess(played => hears(friendsKnown.heard(next, played
        .map((at): LastPlayed => ({type: 'played', at, heardAt: Date.now()})).orElse({type: 'never'}))))
      .onFailure(why => hears(whenNotKnown[why](next)));
  });

  useEffect(() => mayAsk ? asked.untilLeaving(asksForTheList) : undefined, [player, mayAsk]);
  useEffect(() => has(next) ? asked.untilLeaving(asksWhenTheyPlayed) : undefined, [player, next]);

  return <TheFriends.Provider value={known}>{children}</TheFriends.Provider>;
};
