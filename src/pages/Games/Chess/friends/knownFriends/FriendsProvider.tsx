import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useLocation} from 'react-router';
import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import {useOtherPlayerActs, usePlayer, ReadFailure} from '@components/lichess';
import {lichessPlayers, FriendListFailure} from '@components/lichess/otherPlayers';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {useSettledCheck} from '@navigation/settledCheck';
import {useIsPhone} from '@page/pageWindow';
import {stoppableRequest} from '../../stoppableRequest';
import {chessPlaces, useNewGame} from '../../chessAddress';
import {useDelayedWrite} from '../../useDelayedWrite';
import {friendPages} from './friendPages';
import {
  friendBook, friendList, FriendsChange, friendsChange, LastGame, lastGames, MissingFriendsReason, presences
} from './friendBook';
import {FriendsContext} from './friendsContext';
import {useFriendsPlace} from './useFriendsPlace';

const searchNames = [...chessPlaces.friendsSearchNames, ...chessPlaces.friendsPageNames];

const missingFriendsReasons: Record<FriendListFailure | 'signedOut', MissingFriendsReason> = {
  busy: 'busy',
  notPermitted: 'notPermitted',
  silent: 'silent',
  signInEnded: 'silent',
  signedOut: 'silent'
};

const readFailureChanges: Record<ReadFailure | 'signedOut', (friend: string) => Maybe<FriendsChange>> = {
  unreadable: friend => some(friendsChange.heard({friend, lastPlayed: {type: 'unreadable'}})),
  busy: () => some(friendsChange.stoppedAsking({why: 'busy'})),
  silent: () => some(friendsChange.stoppedAsking({why: 'silent'})),
  signInEnded: nothing,
  signedOut: nothing
};

export const FriendsProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, friendsPermission} = usePlayer();
  const {
    listsFriends, seesFriends, lastPlayedWith, findsPlayers, ratesPlayers, followsPlayer
  } = useOtherPlayerActs();
  const {isShown, page: pageAsked, search: written} = useFriendsPlace();
  const isPhone = useIsPhone();
  const {keep, without} = useDecodedSearchParams(chessPlaces.friendsParams);
  const player = signedInAs().orElse(undefined);
  const [held, dispatch] = useReducer(friendBook.reduce, friendBook.atFirst(player));
  const tells = (change: FriendsChange): void => dispatch(friendBook.told(change, player));
  const known = friendBook.about(held, player);
  const listed = friendList.of(known.listing);
  const mayRead = friendsPermission('follow:read') === 'given';
  const mayAsk = isShown && mayRead;
  const {players} = useNewGame();
  const hydrated = useHydration();
  const mayAskForList = hydrated && mayRead && (isShown || players === '2');
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledCheck();
  const {searchField} = known;
  if (searchField.visit !== visit) tells(friendsChange.addressChanged({visit, written}));
  const {unwritten} = searchField;
  const typed = maybe(unwritten).orElse(written);
  const search = typed.trim();
  const page = search === written ? pageAsked : 1;
  const isWritten = search === written;
  const mayAskForThese = mayAsk && isWritten;
  const shown = mayAskForThese ? friendPages.opened(friendList.matching(known.listing, search), page).shown : [];
  const found = mayAskForThese ? friendBook.notFollowedYet(known, search) : [];
  const mayFind = mayAskForThese && known.listing.type === 'listed' && lichessPlayers.canBeSearchedFor(written);
  const term = mayFind ? written : '';
  const yetToSee = presences.yetToSee(known.presences, [...shown.map(({name}) => name), ...found]);
  const yetToRate = mayAsk && not(isPhone) ? friendBook.yetToRate(known, found) : [];
  const namesToRate = yetToRate.join();
  const namesToSee = yetToSee.join();
  const next = isPhone ? '' : lastGames.nextToAskAbout(known.lastGames, shown).orElse('');

  const heardBefore = (leaving: AbortSignal) => (change: FriendsChange): void => {
    if (not(leaving.aborted)) tells(change);
  };

  const asksForList = useEffectEvent((leaving: AbortSignal): void => {
    if (listed.isWhole) return;
    const hears = heardBefore(leaving);
    hears(friendsChange.asked());
    listsFriends(leaving)
      .onSuccess(friends => hears(friendsChange.listed({listed: friends})))
      .onFailure(why => hears(friendsChange.notListed({why: missingFriendsReasons[why]})));
  });

  const asksForPresence = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    seesFriends(yetToSee, leaving)
      .onSuccess(now => hears(friendsChange.seen({names: yetToSee, now})))
      .onFailure(why => hears(friendsChange.notSeen({why})));
  });

  const asksForLastGame = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    lastPlayedWith(next, leaving)
      .onSuccess(played => hears(friendsChange.heard({friend: next, lastPlayed: played
        .map((at): LastGame => ({type: 'played', at})).orElse({type: 'never'})})))
      .onFailure(why => readFailureChanges[why](next).map(hears));
  });

  const asksLichessFor = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    hears(friendsChange.searchStarted());
    findsPlayers(term, leaving)
      .onSuccess(names => hears(friendsChange.searched({finding: {type: 'found', term, names}})))
      .onFailure(why => hears(friendsChange.searched({finding: {type: 'notFound', term, why}})));
  });

  const asksForRatings = useEffectEvent((leaving: AbortSignal): void => {
    const hears = heardBefore(leaving);
    ratesPlayers(yetToRate, leaving)
      .onSuccess(rated => hears(friendsChange.rated({rated})))
      .onFailure(why => hears(friendsChange.notRated({why})));
  });

  const follow = (name: string): void => {
    if (known.following.type === 'asking') return;
    if (friendsPermission('follow:write') !== 'given') {
      return tells(friendsChange.followApprovalNeeded());
    }
    tells(friendsChange.followAsked({name}));
    followsPlayer(name)
      .onSuccess(() => tells(friendsChange.followed({name})))
      .onFailure(why => tells(friendsChange.followRefused({name, why})));
  };

  const writesAddress = (words: string): void => {
    if (words === written) return;
    tells(friendsChange.searchWritten({search: words}));
    if (has(words)) return keep(
      {'games-friends-search': words}, {without: chessPlaces.friendsPageNames, replace: true}
    );
    without(searchNames, {replace: true});
  };
  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(text => writesAddress(text.trim()));
  };
  useDelayedWrite(writes, unwritten);
  const clearsSearch = useEffectEvent(writes);

  useEffect(
    () => mayAskForList ? stoppableRequest.untilLeaving(asksForList) : undefined,
    [player, mayAskForList, isShown]
  );
  useEffect(() => mayAsk
    ? () => dispatch(friendBook.told(friendsChange.tabLeft(), player))
    : undefined, [player, mayAsk]);
  useEffect(() => has(term) ? stoppableRequest.untilLeaving(asksLichessFor) : undefined, [player, term]);
  useEffect(() => has(namesToSee) ? stoppableRequest.untilLeaving(asksForPresence) : undefined, [player, namesToSee]);
  useEffect(() => has(namesToRate) ? stoppableRequest.untilLeaving(asksForRatings) : undefined, [player, namesToRate]);
  useEffect(() => has(next) ? stoppableRequest.untilLeaving(asksForLastGame) : undefined, [player, next]);
  useEffect(() => {
    if (searchField.timesFollowed > 0) clearsSearch();
  }, [searchField.timesFollowed]);

  const types = (text: string): void => tells(friendsChange.typed({text}));

  return <FriendsContext.Provider value={{
    known, typed, search, isWritten, page, follow, types, leavesSearch: writes
  }}>
    {children}
  </FriendsContext.Provider>;
};
