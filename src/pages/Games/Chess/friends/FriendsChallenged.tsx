import {FC, PropsWithChildren} from 'react';
import {TheFriendsChallenged} from './theFriendsChallenged';

type FriendsChallengedProps = PropsWithChildren<{readonly challenges: () => void}>;

export const FriendsChallenged: FC<FriendsChallengedProps> = ({challenges, children}) =>
  <TheFriendsChallenged.Provider value={{whenOffered: show => show(challenges)}}>
    {children}</TheFriendsChallenged.Provider>;
