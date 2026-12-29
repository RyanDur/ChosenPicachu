import {FC, PropsWithChildren} from 'react';
import {TheFriendsChallenged} from './theFriendsChallenged';

type FriendsChallengedProps = PropsWithChildren<{readonly onChallenged: () => void}>;

export const FriendsChallenged: FC<FriendsChallengedProps> = ({onChallenged, children}) =>
  <TheFriendsChallenged.Provider value={{whenOffered: show => show(onChallenged)}}>
    {children}</TheFriendsChallenged.Provider>;
