import {FC, PropsWithChildren} from 'react';
import {useHydration} from '@components';
import {usePlayer} from '@components/lichess';

type SignInGateProps = PropsWithChildren<{readonly signInFirst: string}>;

export const SignInGate: FC<SignInGateProps> = ({signInFirst, children}) => {
  const {whenSignedIn, whenSigningIn, whenSignedOut} = usePlayer();
  const isHydrated = useHydration();
  return <>
    {whenSignedIn(() => children)}
    {whenSigningIn(() => signInFirst)}
    {isHydrated && whenSignedOut(() => signInFirst)}
  </>;
};
