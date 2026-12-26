import {FC} from 'react';
import {ModalOpener} from '@components/Modal';
import {HeldFocus, signInDialogId, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';

export const SignInToPlay: FC<Pick<HeldFocus, 'held' | 'watched'>> = ({held, watched}) => {
  const {whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    {whenSigningIn(() => <ModalOpener className={newGameGoLook} inert>Sign in to play</ModalOpener>)}
    {whenSignedOut(() => <ModalOpener className={newGameGoLook} modal={signInDialogId} autoFocus={held} {...watched}>
      Sign in to play</ModalOpener>)}
  </>;
};
