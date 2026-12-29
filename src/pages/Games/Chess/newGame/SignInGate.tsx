import {FC, PropsWithChildren} from 'react';
import {useHydrated} from '@components';
import {usePlayer} from '../lichess';

type SignInGateProps = PropsWithChildren<{readonly signInFirst: string}>;

export const SignInGate: FC<SignInGateProps> = ({signInFirst, children}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const isHydrated = useHydrated();
  return <>
    {whenSignedIn(() => children)}
    {whenSigningIn(() => signInFirst)}
    {isHydrated && whenSignedOut(() => signInFirst)}
  </>;
};
