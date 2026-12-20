import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {has, Maybe, not, nothing, some} from '@ryandur/sand';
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

const whenNotKnown: Record<WhyNotKnown | 'signedOut', (friend: string) => Maybe<Change>> = {
  unreadable: friend => some(friendsKnown.heard(friend, {type: 'unreadable'})),
  busy: () => some(friendsKnown.stoppedAsking('busy')),
  silent: () => some(friendsKnown.stoppedAsking('silent')),
  signInEnded: nothing,
  signedOut: nothing
};

export const FriendsContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, friendsPermission, listsFriends, seesFriends, lastPlayedWith} = usePlayer();
  const {isShown, page} = useFriendsAsked();
  const player = signedInAs().orElse('');
  const [held, dispatch] = useReducer(friendsKnown.reduce, friendsKnown.atFirst(player));
  const known = friendsKnown.about(held, player);
  const listed = friendsKnown.listedIn(known);
  const mayAsk = isShown && friendsPermission() === 'given';
  const shown = mayAsk ? friendPages.opened(listed, page).shown : [];
  const yetToSee = friendsKnown.yetToSee(known, shown);
  const namesToSee = yetToSee.join();
  const next = friendsKnown.nextToAskAbout(known, shown).orElse('');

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

  const asksWhoIsAround = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    seesFriends(yetToSee, leaving)
      .onSuccess(now => hears(friendsKnown.seen(yetToSee, now)))
      .onFailure(why => hears(friendsKnown.notSeen(why)));
  });

  const asksWhenTheyPlayed = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    lastPlayedWith(next, leaving)
      .onSuccess(played => hears(friendsKnown.heard(next, played
        .map((at): LastPlayed => ({type: 'played', at})).orElse({type: 'never'}))))
      .onFailure(why => whenNotKnown[why](next).map(hears));
  });

  useEffect(() => mayAsk ? asked.untilLeaving(asksForTheList) : undefined, [player, mayAsk]);
  useEffect(() => mayAsk
    ? () => dispatch(friendsKnown.told(player, friendsKnown.tabLeft()))
    : undefined, [player, mayAsk]);
  useEffect(() => has(namesToSee) ? asked.untilLeaving(asksWhoIsAround) : undefined, [player, namesToSee]);
  useEffect(() => has(next) ? asked.untilLeaving(asksWhenTheyPlayed) : undefined, [player, next]);

  return <TheFriends.Provider value={known}>{children}</TheFriends.Provider>;
};
