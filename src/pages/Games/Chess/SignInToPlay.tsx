import {FC} from 'react';
import {HeldFocus, signInDialogId, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';

export const SignInToPlay: FC<HeldFocus> = ({held, watched}) => {
  const {whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    {whenSigningIn(() => <button type="button" command="show-modal" className={newGameGoLook} inert>
      Sign in to play</button>)}
    {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
      className={newGameGoLook} autoFocus={held} {...watched}>Sign in to play</button>)}
  </>;
};
