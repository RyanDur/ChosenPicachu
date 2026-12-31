import {not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {usePlayer} from '@components/lichess';
import {chessPlaces} from '../../chessAddress';

type FriendsPlace = {readonly isShown: boolean; readonly page: number; readonly search: string};

export const useFriendsPlace = (): FriendsPlace => {
  const {'games-tab': tab, 'games-friends-page': page, 'games-friends-search': typed} =
    useDecodedSearchParams(chessPlaces.friendsParams, {'games-friends-page': 1, 'games-friends-search': ''});
  const {signedInAs} = usePlayer();
  const isSignedIn = not(signedInAs().isNothing);
  return {isShown: tab === 'friends' && isSignedIn, page, search: typed.trim()};
};
