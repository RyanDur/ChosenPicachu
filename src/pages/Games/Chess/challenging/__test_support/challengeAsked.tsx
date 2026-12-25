import {FC, useContext} from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {some} from '@ryandur/sand';
import {ThePlayer} from '../../lichess/thePlayer';
import {ChallengeContext} from '../ChallengeContext';
import {useChallenge} from '../useChallenge';

const Asks: FC = () => {
  const {sends, choosesAnotherGame} = useChallenge();
  return <>
    <button type="button" onClick={() => sends({friend: 'iris_mori', isListed: true, color: 'random'})}>
      Challenge
    </button>
    <button type="button" onClick={choosesAnotherGame}>Another game</button>
  </>;
};

type SignedIn = {readonly name: string; readonly letsGo: () => void};

const SignedInAs: FC<SignedIn> = ({name, letsGo}) => {
  const player = {...useContext(ThePlayer), signedInAs: () => some(name), challengesAFriend: () => letsGo};
  return <ThePlayer.Provider value={player}><ChallengeContext><Asks/></ChallengeContext></ThePlayer.Provider>;
};

type Asked = {
  readonly signsIn: (name: string) => void;
  readonly choosesAnotherGame: () => Promise<void>;
};

const by = async (name: string, letsGo: () => void): Promise<Asked> => {
  const {rerender} = render(<SignedInAs name={name} letsGo={letsGo}/>);
  await userEvent.click(screen.getByRole('button', {name: 'Challenge'}));
  return {
    signsIn: other => rerender(<SignedInAs name={other} letsGo={letsGo}/>),
    choosesAnotherGame: () => userEvent.click(screen.getByRole('button', {name: 'Another game'}))
  };
};

export const challengeAsked = {by};
