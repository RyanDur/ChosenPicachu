import {FC} from 'react';
import {classes} from '@components';
import {ModalOpener} from '@components/Modal';
import {challenges, useChallenge} from './challenging';
import {signInDialogId, useHeldFocus, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';
import {useTooFastOnline} from './useTooFastOnline';

type ChallengeButtonProps = {readonly form: string};

export const ChallengeButton: FC<ChallengeButtonProps> = ({form}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const {held, watched} = useHeldFocus();
  const {challenge} = useChallenge();
  const {isTooFast} = useTooFastOnline();
  return <>
    {whenSignedIn(() => <button type="submit" form={form} className={classes.of(newGameGoLook, 'club-dimmable')}
      aria-disabled={isTooFast || challenges.isAsking(challenge)} {...watched}>Challenge</button>)}
    {whenSigningIn(() => <ModalOpener className={newGameGoLook} inert>Sign in to play</ModalOpener>)}
    {whenSignedOut(() => <ModalOpener className={newGameGoLook} modal={signInDialogId} autoFocus={held} {...watched}>
      Sign in to play</ModalOpener>)}
  </>;
};
