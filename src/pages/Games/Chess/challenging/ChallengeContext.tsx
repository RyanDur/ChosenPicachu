import {FC, PropsWithChildren, ReactNode, useEffect, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {useListedFriends} from '../friends';
import {FriendAsked, usePlayer} from '../lichess';
import {challenges} from './challenges';
import {TheChallenge} from './theChallenge';

export const ChallengeContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, challengesAFriend} = usePlayer();
  const player = signedInAs().orElse('');
  const {areAllKnown} = useListedFriends();
  const [challenge, dispatch] = useReducer(challenges.reduce, player, challenges.initial);
  if (challenge.player !== player) dispatch(challenges.playerChanged({player}));

  useEffect(() => challenge.letsGo, [challenge.letsGo]);

  const sends = (asked: FriendAsked): void => {
    const friend = asked.friend.trim();
    if (challenges.isAsking(challenge)) return;
    if (not(has(friend))) return dispatch(challenges.friendNotChosen());
    if (challenges.isOwnName(challenge, friend)) return dispatch(challenges.ownNameChosen());
    if (not(challenges.isAPlayersName(friend))) return dispatch(challenges.notAPlayersName({friend}));
    if (areAllKnown && not(asked.isListed)) return dispatch(challenges.notInTheList({friend}));
    dispatch(challenges.asked({friend}));
    if (not(challenges.sends(challenge, friend))) return;
    const letsGo = challengesAFriend({...asked, friend}, news => dispatch(challenges.heard({news})));
    dispatch(challenges.connected({letsGo}));
  };

  const choosesAnotherGame = (): void => dispatch(challenges.otherGameChosen());

  const choosesAFriend = (): void => dispatch(challenges.friendChosen());

  const whenAccepted = (show: (id: string) => ReactNode): ReactNode =>
    challenges.gameAccepted(challenge).map(show).orElse(null);

  const theChallenge = {
    isAsking: challenges.isAsking(challenge),
    said: challenges.said(challenge),
    sends,
    choosesAnotherGame,
    choosesAFriend,
    whenAccepted
  };

  return <TheChallenge.Provider value={theChallenge}>
    {children}
  </TheChallenge.Provider>;
};
