import {FC} from 'react';
import {usePlayer} from '@components/lichess';
import {useChallenge} from '../../friendChallenge';
import {useHeldFocus} from '../../keyboardFocus';
import {SignInButton} from './SignInButton';
import {useSpeedWarning} from './useSpeedWarning';

type ChallengeButtonProps = {readonly form: string};

export const ChallengeButton: FC<ChallengeButtonProps> = ({form}) => {
  const {whenSignedIn} = usePlayer();
  const {held, watched} = useHeldFocus();
  const {isAsking} = useChallenge();
  const {isTooFast} = useSpeedWarning();
  return <>
    {whenSignedIn(() => <button type="submit" form={form} className="new-game-go club-pressable smoked-while-disabled club-dimmable"
      aria-disabled={isTooFast || isAsking} {...watched}>Challenge</button>)}
    <SignInButton held={held} watched={watched}/>
  </>;
};
