import {FC} from 'react';
import {HeldFocus, signInDialogId, usePlayer} from './lichess';

export const SignInToPlay: FC<Pick<HeldFocus, 'held' | 'watched'>> = ({held, watched}) => {
  const {whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    {whenSigningIn(() => <button type="button" className="new-game-go club-pressable smoked-while-disabled" inert>
      Sign in to play</button>)}
    {whenSignedOut(() => <button type="button" command="show-modal" commandfor={signInDialogId}
      className="new-game-go club-pressable smoked-while-disabled" autoFocus={held} {...watched}>Sign in to
      play</button>)}
  </>;
};
