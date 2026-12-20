import {FC, PropsWithChildren} from 'react';
import {classes} from '@components';
import {ModalOpener} from '@components/Modal';
import {signInDialogId, useHeldFocus, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';

type StartOnlineProps = PropsWithChildren<{
  readonly isHeldBack: boolean;
  readonly onStart: () => void;
}>;

export const StartOnline: FC<StartOnlineProps> = ({isHeldBack, onStart, children}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const {held, watched} = useHeldFocus();
  return <>
    {whenSignedIn(() => <button type="button" className={classes.of(newGameGoLook, 'club-dimmable')}
      aria-disabled={isHeldBack} onClick={onStart} {...watched}>{children}</button>)}
    {whenSigningIn(() => <ModalOpener className={newGameGoLook} inert>Sign in to play</ModalOpener>)}
    {whenSignedOut(() => <ModalOpener className={newGameGoLook} modal={signInDialogId} autoFocus={held} {...watched}>
      Sign in to play</ModalOpener>)}
  </>;
};
