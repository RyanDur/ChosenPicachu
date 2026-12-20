import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer, useState} from 'react';
import {has, Maybe, not, nothing, some} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {asked} from '../asked';
import {chessPlaces} from '../chessPlaces';
import {playersOnLichess, usePlayer, WhyNoFriends, WhyNotFollowed, WhyNotKnown} from '../lichess';
import {friendPages} from './friendPages';
import {Change, Following, friendsKnown, LastPlayed, WhyMissing} from './friendsKnown';
import {TheFriends} from './theFriends';
import {useFriendsAsked} from './useFriendsAsked';
import {useOnceStill} from './useOnceStill';

const typingPause = 300;

const searchNames = [...chessPlaces.friendsSearchNames, ...chessPlaces.friendsPageNames];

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

const afterARefusal: Record<WhyNotFollowed | 'signedOut', (name: string) => Following> = {
  notPermitted: () => ({type: 'needsApproval'}),
  notNow: name => ({type: 'notAdded', name, why: 'notNow'}),
  notAdded: name => ({type: 'notAdded', name, why: 'notAdded'}),
  silent: name => ({type: 'notAdded', name, why: 'silent'}),
  signInEnded: () => ({type: 'nobody'}),
  signedOut: () => ({type: 'nobody'})
};

export const FriendsContext: FC<PropsWithChildren> = ({children}) => {
  const {
    signedInAs, friendsPermission, listsFriends, seesFriends, lastPlayedWith, findsPlayers, ratesPlayers, followsPlayer
  } = usePlayer();
  const {isShown, page: pageAsked, search: written} = useFriendsAsked();
  const {keep, without} = useDecodedSearchParams(chessPlaces.friendsParams);
  const player = signedInAs().orElse('');
  const [held, dispatch] = useReducer(friendsKnown.reduce, friendsKnown.atFirst(player));
  const known = friendsKnown.about(held, player);
  const listed = friendsKnown.listedIn(known);
  const mayAsk = isShown && friendsPermission('follow:read') === 'given';
  const [field, setField] = useState({typed: written, wrote: written});
  if (field.wrote !== written) setField({typed: written, wrote: written});
  const search = field.typed.trim();
  const page = search === written ? pageAsked : 1;
  const still = useOnceStill(field.typed, typingPause);
  const mayAskForThese = mayAsk && still === field.typed;
  const shown = mayAskForThese ? friendPages.opened(friendsKnown.matching(known, search), page).shown : [];
  const found = mayAskForThese ? friendsKnown.notFollowedYet(known, search) : [];
  const mayFind = mayAskForThese && known.listing.type === 'listed' && playersOnLichess.canBeSearchedFor(written);
  const term = mayFind ? written : '';
  const yetToSee = friendsKnown.yetToSee(known, [...shown, ...found]);
  const yetToRate = friendsKnown.yetToRate(known, found);
  const namesToRate = yetToRate.join();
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

  const asksLichessFor = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    hears(friendsKnown.searching());
    findsPlayers(term, leaving)
      .onSuccess(names => hears(friendsKnown.searched({type: 'found', term, names})))
      .onFailure(why => hears(friendsKnown.searched({type: 'notFound', term, why})));
  });

  const asksForRatings = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    ratesPlayers(yetToRate, leaving)
      .onSuccess(rated => hears(friendsKnown.rated(rated)))
      .onFailure(why => hears(friendsKnown.notRated(why)));
  });

  // React cannot redraw at once from inside an effect
  const clearsTheSearch = useEffectEvent((): void => without(searchNames, {replace: true, flushSync: false}));

  const tells = (change: Change): void => dispatch(friendsKnown.told(player, change));

  const follow = (name: string): void => {
    if (known.following.type === 'asking') return;
    if (friendsPermission('follow:write') !== 'given') {
      return tells(friendsKnown.following({type: 'needsApproval'}));
    }
    tells(friendsKnown.following({type: 'asking', name}));
    followsPlayer(name)
      .onSuccess(() => tells(friendsKnown.followed(name)))
      .onFailure(why => tells(friendsKnown.following(afterARefusal[why](name))));
  };

  const writes = (typed: string): void => {
    const words = typed.trim();
    if (words === field.wrote) return;
    setField({typed, wrote: words});
    if (has(words)) return keep(
      {'games-friends-search': typed}, {without: chessPlaces.friendsPageNames, replace: true, flushSync: false}
    );
    without(searchNames, {replace: true, flushSync: false});
  };
  const writesOnceStill = useEffectEvent(writes);

  const types = (typed: string): void => {
    tells(friendsKnown.searchChanged());
    setField({...field, typed});
  };

  useEffect(() => writesOnceStill(still), [still]);
  useEffect(() => mayAsk ? asked.untilLeaving(asksForTheList) : undefined, [player, mayAsk]);
  useEffect(() => mayAsk
    ? () => dispatch(friendsKnown.told(player, friendsKnown.tabLeft()))
    : undefined, [player, mayAsk]);
  useEffect(() => has(term) ? asked.untilLeaving(asksLichessFor) : undefined, [player, term]);
  useEffect(() => has(namesToSee) ? asked.untilLeaving(asksWhoIsAround) : undefined, [player, namesToSee]);
  useEffect(() => has(namesToRate) ? asked.untilLeaving(asksForRatings) : undefined, [player, namesToRate]);
  useEffect(() => has(next) ? asked.untilLeaving(asksWhenTheyPlayed) : undefined, [player, next]);
  useEffect(() => {
    if (known.timesFollowed > 0) clearsTheSearch();
  }, [known.timesFollowed]);

  const leavesTheSearch = (): void => writes(field.typed);

  return <TheFriends.Provider value={{known, typed: field.typed, search, page, follow, types, leavesTheSearch}}>
    {children}
  </TheFriends.Provider>;
};
