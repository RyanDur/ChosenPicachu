import {FC} from 'react';
import {not} from '@ryandur/sand';
import {useHydration} from '@components';
import {ModalOpener} from '@components/Modal';
import {usePlayer} from '@components/lichess';
import {AccountMenu} from './AccountMenu';
import {DepartureProvider} from '../departure';
import {SignInDialog} from './SignInDialog';
import {signInDialogId} from '../signInDialogId';
import {useHeldFocus} from '../../keyboardFocus';
import './PlayerSeat.css';

export const PlayerSeat: FC = () => {
  const hydrated = useHydration();
  const {whenSigningIn, whenSignedOut} = usePlayer();
  const {held, watched} = useHeldFocus();
  return <>
    <AccountMenu autoFocus={held} {...watched}/>
    {whenSigningIn(() => <output className="player-seat paragraph bold">Signing in…</output>)}
    {whenSignedOut(({justNow}) => <>
      <ModalOpener commandfor={hydrated ? signInDialogId : undefined}
        className="player-seat path field hairline-outline paragraph bold attentive reachable"
        autoFocus={justNow || held} inert={not(hydrated)} {...watched}>Sign in</ModalOpener>
      {hydrated && <DepartureProvider><SignInDialog id={signInDialogId} {...watched}/></DepartureProvider>}
    </>)}
  </>;
};
