import {has, not} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePlayer} from '@components/lichess';
import {useNewGame} from '../../../chessAddress';
import {useNewGameFriend, useOpponentChoice} from '../../newGameFriend';

type FriendEntry = {readonly isOpen: boolean; readonly isSendable: boolean; readonly needsSigningIn: boolean};

export const useFriendEntry = (): FriendEntry => {
  const {players} = useNewGame();
  const {friend} = useNewGameFriend();
  const against = useOpponentChoice();
  const {signedInAs} = usePlayer();
  const isHydrated = useHydration();
  const isSignedIn = isHydrated && signedInAs().map(() => true).orElse(false);
  const isSignedOut = isHydrated && not(isSignedIn);
  return {
    isOpen: players === '2' && (isSignedIn || has(friend)),
    isSendable: isSignedIn && against === 'friend',
    needsSigningIn: isSignedOut && against === 'someoneHere'
  };
};
