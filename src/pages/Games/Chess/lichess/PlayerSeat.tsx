import {FC, useContext} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {ModalOpener} from '@components/Modal';
import {AccountMenu} from './AccountMenu';
import {SignInDialog} from './SignInDialog';
import {ThePlayer} from './thePlayer';
import './PlayerSeat.css';

const dialogId = 'lichess-sign-in';

export const PlayerSeat: FC = () => {
  const hydrated = useHydrated();
  const {signedIn, signingIn, justSignedOut} = useContext(ThePlayer);
  if (signingIn) return <output className="player-seat paragraph bold">Signing in…</output>;
  return signedIn.either(({name, kept}) => <AccountMenu name={name} kept={kept}/>, () => <>
    <ModalOpener className="player-seat path field hairline-outline paragraph bold attentive reachable"
      autoFocus={justSignedOut} modal={hydrated ? dialogId : undefined} inert={not(hydrated)}>Sign in</ModalOpener>
    {hydrated && <SignInDialog id={dialogId}/>}
  </>);
};
