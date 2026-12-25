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
    <button type="button" onClick={() => sends({friend: 'iris_mori', isListed: true, color: 'either'})}>
      Challenge
    </button>
    <button type="button" onClick={choosesAnotherGame}>Another game</button>
  </>;
};

type Connection = {open: boolean};

type SignedIn = {readonly name: string; readonly connection: Connection};

const SignedInAs: FC<SignedIn> = ({name, connection}) => {
  const player = {
    ...useContext(ThePlayer),
    signedInAs: () => some(name),
    challengesAFriend: () => {
      connection.open = true;
      return () => {
        connection.open = false;
      };
    }
  };
  return <ThePlayer.Provider value={player}><ChallengeContext><Asks/></ChallengeContext></ThePlayer.Provider>;
};

type Asked = {
  readonly signsIn: (name: string) => void;
  readonly choosesAnotherGame: () => Promise<void>;
  readonly isConnected: () => boolean;
};

const by = async (name: string): Promise<Asked> => {
  const connection: Connection = {open: false};
  const {rerender} = render(<SignedInAs name={name} connection={connection}/>);
  await userEvent.click(screen.getByRole('button', {name: 'Challenge'}));
  return {
    isConnected: () => connection.open,
    signsIn: other => rerender(<SignedInAs name={other} connection={connection}/>),
    choosesAnotherGame: () => userEvent.click(screen.getByRole('button', {name: 'Another game'}))
  };
};

export const challengeAsked = {by};
