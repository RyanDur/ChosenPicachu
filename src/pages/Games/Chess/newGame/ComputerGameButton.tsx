import {FC} from 'react';
import {useHeldFocus} from '../useHeldFocus';
import {usePlayer} from '../lichess';
import {useNewGameClock} from './newGameClock';
import {SignInButton} from './SignInButton';
import {starts, useComputerGame} from '../starting';
import {useNewGame} from '../useNewGame';
import {useTooFastOnline} from './useTooFastOnline';

export const ComputerGameButton: FC = () => {
  const {whenSignedIn} = usePlayer();
  const {held, watched} = useHeldFocus();
  const {level, color} = useNewGame();
  const {start, asksFor} = useComputerGame();
  const {clock} = useNewGameClock();
  const {isTooFast} = useTooFastOnline();

  const asksTheComputer = (): void => {
    if (isTooFast) return;
    asksFor({level: Number(level), color, clock});
  };

  return <>
    {whenSignedIn(() => <button type="button" className="new-game-go club-pressable smoked-while-disabled club-dimmable"
      aria-disabled={isTooFast || starts.isAsking(start)} onClick={asksTheComputer} {...watched}>Start a game</button>)}
    <SignInButton held={held} watched={watched}/>
  </>;
};
