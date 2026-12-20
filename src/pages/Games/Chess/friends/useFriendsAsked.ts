import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {usePlayer} from '../lichess';

type FriendsAsked = {readonly isShown: boolean; readonly page: number};

export const useFriendsAsked = (): FriendsAsked => {
  const {'games-tab': tab, 'games-friends-page': page} =
    useDecodedSearchParams(chessPlaces.friendsParams, {'games-friends-page': 1});
  const {signedInAs} = usePlayer();
  const isSignedIn = signedInAs().map(() => true).orElse(false);
  return {isShown: tab === 'friends' && isSignedIn, page};
};
