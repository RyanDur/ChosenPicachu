import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useLocation} from 'react-router';
import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePlayer, ReadFailure} from '@components/lichess';
import {playersOnLichess, FriendListFailure} from '@components/lichess/otherPlayers';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {useSettledCheck} from '@navigation/settled';
import {useIsPhone} from '@page/pageWindow';
import {stoppableRequest} from '../../stoppableRequest';
import {chessPlaces, useNewGame} from '../../chessAddress';
import {useWrittenOnceStill} from '../../useWrittenOnceStill';
import {friendPages} from './friendPages';
import {Change, friendsKnown, LastPlayed, WhyMissing} from './friendsKnown';
import {FriendsContext} from './friendsContext';
import {useFriendsAsked} from './useFriendsAsked';

const searchNames = [...chessPlaces.friendsSearchNames, ...chessPlaces.friendsPageNames];

const whyMissing: Record<FriendListFailure | 'signedOut', WhyMissing> = {
  busy: 'busy',
  notPermitted: 'notPermitted',
  silent: 'silent',
  signInEnded: 'silent',
  signedOut: 'silent'
};

const whenNotKnown: Record<ReadFailure | 'signedOut', (friend: string) => Maybe<Change>> = {
  unreadable: friend => some(friendsKnown.heard({friend, lastPlayed: {type: 'unreadable'}})),
  busy: () => some(friendsKnown.stoppedAsking({why: 'busy'})),
  silent: () => some(friendsKnown.stoppedAsking({why: 'silent'})),
  signInEnded: nothing,
  signedOut: nothing
};

export const FriendsProvider: FC<PropsWithChildren> = ({children}) => {
  const {
    signedInAs, friendsPermission, listsFriends, seesFriends, lastPlayedWith, findsPlayers, ratesPlayers, followsPlayer
  } = usePlayer();
  const {isShown, page: pageAsked, search: written} = useFriendsAsked();
  const isPhone = useIsPhone();
  const {keep, without} = useDecodedSearchParams(chessPlaces.friendsParams);
  const player = signedInAs().orElse(undefined);
  const [held, dispatch] = useReducer(friendsKnown.reduce, friendsKnown.atFirst(player));
  const tells = (change: Change): void => dispatch(friendsKnown.told(change, player));
  const known = friendsKnown.about(held, player);
  const listed = friendsKnown.listedIn(known);
  const mayRead = friendsPermission('follow:read') === 'given';
  const mayAsk = isShown && mayRead;
  const {players} = useNewGame();
  const hydrated = useHydration();
  const mayAskForTheList = hydrated && mayRead && (isShown || players === '2');
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledCheck();
  const {searchField} = known;
  if (searchField.visit !== visit) tells(friendsKnown.addressChanged({visit, written}));
  const {unwritten} = searchField;
  const typed = maybe(unwritten).orElse(written);
  const search = typed.trim();
  const page = search === written ? pageAsked : 1;
  const isWritten = search === written;
  const mayAskForThese = mayAsk && isWritten;
  const shown = mayAskForThese ? friendPages.opened(friendsKnown.matching(known, search), page).shown : [];
  const found = mayAskForThese ? friendsKnown.notFollowedYet(known, search) : [];
  const mayFind = mayAskForThese && known.listing.type === 'listed' && playersOnLichess.canBeSearchedFor(written);
  const term = mayFind ? written : '';
  const yetToSee = friendsKnown.yetToSee(known, [...shown, ...found]);
  const yetToRate = mayAsk && not(isPhone) ? friendsKnown.yetToRate(known, found) : [];
  const namesToRate = yetToRate.join();
  const namesToSee = yetToSee.join();
  const next = isPhone ? '' : friendsKnown.nextToAskAbout(known, shown).orElse('');

  const heardBefore = (leaving: AbortSignal) => (change: Change): void => {
    if (not(leaving.aborted)) tells(change);
  };

  const asksForTheList = useEffectEvent((leaving: AbortSignal): void => {
    if (listed.isWhole) return;
    const hears = heardBefore(leaving);
    hears(friendsKnown.asked());
    listsFriends(leaving)
      .onSuccess(friends => hears(friendsKnown.listed({listed: friends})))
      .onFailure(why => hears(friendsKnown.notListed({why: whyMissing[why]})));
  });

  const asksWhoIsAround = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    seesFriends(yetToSee, leaving)
      .onSuccess(now => hears(friendsKnown.seen({names: yetToSee, now})))
      .onFailure(why => hears(friendsKnown.notSeen({why})));
  });

  const asksWhenTheyPlayed = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    lastPlayedWith(next, leaving)
      .onSuccess(played => hears(friendsKnown.heard({friend: next, lastPlayed: played
        .map((at): LastPlayed => ({type: 'played', at})).orElse({type: 'never'})})))
      .onFailure(why => whenNotKnown[why](next).map(hears));
  });

  const asksLichessFor = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    hears(friendsKnown.searchStarted());
    findsPlayers(term, leaving)
      .onSuccess(names => hears(friendsKnown.searched({finding: {type: 'found', term, names}})))
      .onFailure(why => hears(friendsKnown.searched({finding: {type: 'notFound', term, why}})));
  });

  const asksForRatings = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    ratesPlayers(yetToRate, leaving)
      .onSuccess(rated => hears(friendsKnown.rated({rated})))
      .onFailure(why => hears(friendsKnown.notRated({why})));
  });

  const follow = (name: string): void => {
    if (known.following.type === 'asking') return;
    if (friendsPermission('follow:write') !== 'given') {
      return tells(friendsKnown.followApprovalNeeded());
    }
    tells(friendsKnown.followAsked({name}));
    followsPlayer(name)
      .onSuccess(() => tells(friendsKnown.followed({name})))
      .onFailure(why => tells(friendsKnown.followRefused({name, why})));
  };

  const writesTheAddress = (words: string): void => {
    if (words === written) return;
    tells(friendsKnown.searchWritten({search: words}));
    if (has(words)) return keep(
      {'games-friends-search': words}, {without: chessPlaces.friendsPageNames, replace: true}
    );
    without(searchNames, {replace: true});
  };
  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(text => writesTheAddress(text.trim()));
  };
  useWrittenOnceStill(writes, unwritten);
  const clearsTheSearch = useEffectEvent(writes);

  useEffect(
    () => mayAskForTheList ? stoppableRequest.untilLeaving(asksForTheList) : undefined,
    [player, mayAskForTheList, isShown]
  );
  useEffect(() => mayAsk
    ? () => dispatch(friendsKnown.told(friendsKnown.tabLeft(), player))
    : undefined, [player, mayAsk]);
  useEffect(() => has(term) ? stoppableRequest.untilLeaving(asksLichessFor) : undefined, [player, term]);
  useEffect(() => has(namesToSee) ? stoppableRequest.untilLeaving(asksWhoIsAround) : undefined, [player, namesToSee]);
  useEffect(() => has(namesToRate) ? stoppableRequest.untilLeaving(asksForRatings) : undefined, [player, namesToRate]);
  useEffect(() => has(next) ? stoppableRequest.untilLeaving(asksWhenTheyPlayed) : undefined, [player, next]);
  useEffect(() => {
    if (known.timesFollowed > 0) clearsTheSearch();
  }, [known.timesFollowed]);

  const types = (text: string): void => tells(friendsKnown.typed({text}));

  return <FriendsContext.Provider value={{
    known, typed, search, isWritten, page, follow, types, leavesTheSearch: writes
  }}>
    {children}
  </FriendsContext.Provider>;
};
