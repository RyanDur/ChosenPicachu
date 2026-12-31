import {FC, PropsWithChildren, useEffect, useEffectEvent, useReducer} from 'react';
import {useLocation} from 'react-router';
import {has, maybe} from '@ryandur/sand';
import {useOtherPlayerActs, usePlayer} from '@components/lichess';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {useSettledCheck} from '@navigation/settledCheck';
import {chessPlaces} from '../../chessAddress';
import {useDelayedWrite} from '../../useDelayedWrite';
import {friendPages} from './friendPages';
import {friendBook, FriendsChange, friendsChange} from './friendBook';
import {FriendsContext} from './friendsContext';
import {
  useAskForLastGames, useAskForList, useAskForRatings, useAskForStatuses, useSearchLichess
} from './lichessQuestions';
import {useFriendsPlace} from './useFriendsPlace';

const searchNames = [...chessPlaces.friendsSearchNames, ...chessPlaces.friendsPageNames];

export const FriendsProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, friendsPermission} = usePlayer();
  const {followsPlayer} = useOtherPlayerActs();
  const {isShown: isTabShown, page: pageAsked, search: written} = useFriendsPlace();
  const {keep, without} = useDecodedSearchParams(chessPlaces.friendsParams);
  const player = signedInAs().orElse(undefined);
  const [held, dispatch] = useReducer(friendBook.reduce, friendBook.atFirst(player));
  const tells = (change: FriendsChange): void => dispatch(friendBook.told(change, player));
  const known = friendBook.about(held, player);
  const mayReadFollows = friendsPermission('follow:read') === 'given';
  const areFriendsShown = isTabShown && mayReadFollows;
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
  const isSearchShown = areFriendsShown && isWritten;
  const shown = isSearchShown ? friendPages.opened(friendBook.matching(known, search), page).shown : [];
  const found = isSearchShown ? friendBook.notFollowedYet(known, search) : [];

  useAskForList({known, tells, mayReadFollows, isTabShown});
  useSearchLichess({known, tells, isSearchShown, search: written});
  useAskForStatuses({known, tells, names: [...shown.map(({name}) => name), ...found]});
  useAskForRatings({known, tells, areFriendsShown, found});
  useAskForLastGames({known, tells, shown});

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

  useEffect(() => areFriendsShown
    ? () => dispatch(friendBook.told(friendsChange.tabClosed(), player))
    : undefined, [player, areFriendsShown]);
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
