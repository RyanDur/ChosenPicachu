import {FC, PropsWithChildren, ReactNode, useEffect, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useChallengeActs, usePlayer} from '@components/lichess';
import type {ChallengeTerms} from '@components/lichess/challenges';
import {useListedFriends} from '../friends/knownFriends';
import {challenges} from './challenges';
import {ChallengeContext} from './challengeContext';
import {challengeWords} from './challengeWords';

export const ChallengeProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const {challengesFriend} = useChallengeActs();
  const player = signedInAs().orElse(undefined);
  const {areAllKnown} = useListedFriends();
  const [challenge, dispatch] = useReducer(challenges.reduce, player, challenges.initial);
  if (challenge.player !== player) dispatch(challenges.playerChanged({player}));

  useEffect(() => challenge.letsGo, [challenge.letsGo]);

  const sends = (terms: ChallengeTerms): void => {
    const friend = terms.friend.trim();
    if (challenges.isAsking(challenge)) return;
    if (challenges.isOwnName(challenge, friend)) return dispatch(challenges.ownNameChosen());
    if (not(challenges.isPlayerName(friend))) return dispatch(challenges.impossibleNameChosen({friend}));
    if (areAllKnown && not(terms.isListed)) return dispatch(challenges.unlistedFriendChosen({friend}));
    dispatch(challenges.asked({friend}));
    if (not(challenges.sends(challenge, friend))) return;
    const letsGo = challengesFriend({...terms, friend}, news => dispatch(challenges.heard({news})));
    dispatch(challenges.connected({letsGo}));
  };

  const choosesAnotherGame = (): void => dispatch(challenges.otherGameChosen());

  const choosesFriend = (): void => dispatch(challenges.friendChosen());

  const whenAccepted = (show: (id: string) => ReactNode): ReactNode =>
    challenges.gameAccepted(challenge).map(show).orElse(null);

  const heldChallenge = {
    isAsking: challenges.isAsking(challenge),
    said: challengeWords.of(challenge),
    sends,
    choosesAnotherGame,
    choosesFriend,
    whenAccepted
  };

  return <ChallengeContext.Provider value={heldChallenge}>
    {children}
  </ChallengeContext.Provider>;
};
