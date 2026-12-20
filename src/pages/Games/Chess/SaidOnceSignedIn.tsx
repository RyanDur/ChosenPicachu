import {FC, PropsWithChildren} from 'react';
import {usePlayer} from './lichess';

type SaidOnceSignedInProps = PropsWithChildren<{readonly signInFirst: string}>;

export const SaidOnceSignedIn: FC<SaidOnceSignedInProps> = ({signInFirst, children}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  return <>
    {whenSignedIn(() => children)}
    {whenSigningIn(() => signInFirst)}
    {whenSignedOut(() => signInFirst)}
  </>;
};
