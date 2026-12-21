import {FC, PropsWithChildren, ReactNode, useEffect, useReducer, useState} from 'react';
import {has, not} from '@ryandur/sand';
import {useListedFriends} from '../friends';
import {FriendAsked, usePlayer} from '../lichess';
import {challenges} from './challenges';
import {TheChallenge} from './theChallenge';

type Connection = {readonly letsGo: () => void};

export const ChallengeContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, challengesAFriend} = usePlayer();
  const player = signedInAs().orElse('');
  const {areAllKnown} = useListedFriends();
  const [challenge, dispatch] = useReducer(challenges.reduce, player, challenges.initial);
  const [connection, setConnection] = useState<Connection>({letsGo: () => undefined});
  if (challenge.player !== player) dispatch(challenges.playerChanged({player}));

  useEffect(() => connection.letsGo, [connection]);

  const sends = (asked: FriendAsked): void => {
    const friend = asked.friend.trim();
    if (challenges.isAsking(challenge)) return;
    if (not(has(friend))) return dispatch(challenges.friendNotChosen());
    if (challenges.isOwnName(challenge, friend)) return dispatch(challenges.ownNameChosen());
    if (not(challenges.isAPlayersName(friend))) return dispatch(challenges.notAPlayersName({friend}));
    if (areAllKnown && not(asked.isListed)) return dispatch(challenges.notInTheList({friend}));
    dispatch(challenges.asked({friend}));
    if (not(challenges.sends(challenge, friend))) return;
    setConnection({letsGo: challengesAFriend({...asked, friend}, news => dispatch(challenges.heard({news})))});
  };

  const choosesAnotherGame = (): void => {
    dispatch(challenges.otherGameChosen());
    setConnection({letsGo: () => undefined});
  };

  const choosesAFriend = (): void => dispatch(challenges.friendChosen());

  const whenAccepted = (show: (id: string) => ReactNode): ReactNode =>
    challenges.gameAccepted(challenge).map(show).orElse(null);

  return <TheChallenge.Provider value={{challenge, sends, choosesAnotherGame, choosesAFriend, whenAccepted}}>
    {children}
  </TheChallenge.Provider>;
};
