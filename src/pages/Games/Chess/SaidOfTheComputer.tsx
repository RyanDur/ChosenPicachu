import {FC, PropsWithChildren} from 'react';
import {usePlayer} from './lichess';

const signInFirst = 'Lichess’s computer needs you signed in.';

export const SaidOfTheComputer: FC<PropsWithChildren> = ({children}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    {whenSignedIn(() => children)}
    {whenSigningIn(() => signInFirst)}
    {whenSignedOut(() => signInFirst)}
  </>;
};
