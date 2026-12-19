import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydrated} from '@components';
import {ModalOpener} from '@components/Modal';
import {AccountMenu} from './AccountMenu';
import {SignInDialog} from './SignInDialog';
import {usePlayer} from './usePlayer';
import './PlayerSeat.css';

const dialogId = 'lichess-sign-in';

export const PlayerSeat: FC = () => {
  const hydrated = useHydrated();
  const {whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    <AccountMenu/>
    {whenSigningIn(() => <output className="player-seat paragraph bold">Signing in…</output>)}
    {whenSignedOut(({justNow}) => <>
      <ModalOpener className="player-seat path field hairline-outline paragraph bold attentive reachable"
        autoFocus={justNow} modal={hydrated ? dialogId : undefined} inert={not(hydrated)}>Sign in</ModalOpener>
      {hydrated && <SignInDialog id={dialogId}/>}
    </>)}
  </>;
};
