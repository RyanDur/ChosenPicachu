import {FC} from 'react';
import {classes} from '@components';
import {challenges, useChallenge} from './challenging';
import {useHeldFocus, usePlayer} from './lichess';
import {newGameGoLook} from './newGameGoLook';
import {SignInToPlay} from './SignInToPlay';
import {useTooFastOnline} from './useTooFastOnline';

type ChallengeButtonProps = {readonly form: string};

export const ChallengeButton: FC<ChallengeButtonProps> = ({form}) => {
  const {whenSignedIn} = usePlayer();
  const {held, watched} = useHeldFocus();
  const {challenge} = useChallenge();
  const {isTooFast} = useTooFastOnline();
  return <>
    {whenSignedIn(() => <button type="submit" form={form} className={classes.of(newGameGoLook, 'club-dimmable')}
      aria-disabled={isTooFast || challenges.isAsking(challenge)} {...watched}>Challenge</button>)}
    <SignInToPlay held={held} watched={watched}/>
  </>;
};
