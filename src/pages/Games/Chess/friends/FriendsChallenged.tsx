import {FC, PropsWithChildren} from 'react';
import {some} from '@ryandur/sand';
import {TheFriendsChallenged} from './theFriendsChallenged';

type FriendsChallengedProps = PropsWithChildren<{readonly challenges: () => void}>;

export const FriendsChallenged: FC<FriendsChallengedProps> = ({challenges, children}) =>
  <TheFriendsChallenged.Provider value={some(challenges)}>{children}</TheFriendsChallenged.Provider>;
