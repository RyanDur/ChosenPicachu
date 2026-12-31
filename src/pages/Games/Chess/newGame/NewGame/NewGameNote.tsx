import {FC, ReactElement} from 'react';
import {CarriedLink} from '@navigation/carriedLink';
import {chessPlaces} from '../../chessAddress';
import {starts, useStart} from '../../computerGameStart';
import {useChallenge} from '../../friendChallenge';
import {matchOpponent, useOpponentChoice} from '../newGameFriend';
import {SignInGate} from './SignInGate';
import {StorageNote} from './StorageNote';
import {useSpeedWarning} from './useSpeedWarning';

const tooFastSaid = 'The clock is too fast for an online game. Open Clock to change it.';

export const NewGameNote: FC = () => {
  const against = useOpponentChoice();
  const {start} = useStart();
  const {said, whenAccepted} = useChallenge();
  const {isTooFast} = useSpeedWarning();
  return <p className="new-game-said paragraph muted-ink">
    <output>
      {matchOpponent(against, {
        computer: (): ReactElement => <SignInGate signInFirst="Lichess’s computer needs you signed in.">
          {isTooFast ? tooFastSaid : starts.said(start)}
        </SignInGate>,
        friend: (): ReactElement => <>
          <SignInGate signInFirst="Playing online needs you signed in.">{isTooFast ? tooFastSaid : said}</SignInGate>
          {whenAccepted(id => <> <CarriedLink className="club-linked reachable"
            to={chessPlaces.toGame(id)} leaving={chessPlaces.namesDroppedAtBoard}>Go to the game.</CarriedLink></>)}
        </>,
        someoneHere: (): ReactElement => <StorageNote/>
      }).orNull()}
    </output>
  </p>;
};
