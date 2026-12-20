import {FC} from 'react';
import {classes} from '@components';
import {ModalOpener} from '@components/Modal';
import {signInDialogId, useHeldFocus, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';

type StartTheComputerProps = {
  readonly isHeldBack: boolean;
  readonly onStart: () => void;
};

export const StartTheComputer: FC<StartTheComputerProps> = ({isHeldBack, onStart}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const {held, watched} = useHeldFocus();
  return <>
    {whenSignedIn(() => <button type="button" className={classes.of(newGameGoLook, 'club-dimmable')}
      aria-disabled={isHeldBack} onClick={onStart} {...watched}>Start a game</button>)}
    {whenSigningIn(() => <ModalOpener className={newGameGoLook} inert>Sign in to play</ModalOpener>)}
    {whenSignedOut(() => <ModalOpener className={newGameGoLook} modal={signInDialogId} autoFocus={held} {...watched}>
      Sign in to play</ModalOpener>)}
  </>;
};
