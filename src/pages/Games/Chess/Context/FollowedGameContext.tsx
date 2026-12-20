import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {gameSetUp} from '../gameSetUp';
import {useKeptGames} from '../kept';
import {lichessGameId, usePlayer} from '../lichess';
import {useBoardAsked} from '../useBoardAsked';
import {following} from './following';
import {TheFollowedGame} from './theFollowedGame';

export const FollowedGameContext: FC<PropsWithChildren> = ({children}) => {
  const {asked: id} = useBoardAsked();
  const {gameOn, typeOf, isAnothers} = useKeptGames();
  const {signedInAs, followsGame} = usePlayer();
  const player = signedInAs().orElse('');
  const isOnLichess = not(isAnothers(id))
    && typeOf(id).map(type => type === 'online').orElse(lichessGameId.isWrittenLikeOne(id));
  const follows = isOnLichess && has(player);
  const [held, dispatch] = useReducer(following.reduce, following.initial);

  const startsFollowing = useEffectEvent(() => {
    const opponent = gameOn(id).mBind(gameSetUp.personAcross).orElse(undefined);
    return followsGame({id, opponent}, news => dispatch(following.told({id, player}, news)));
  });

  useEffect(() => follows ? startsFollowing() : undefined, [id, player, follows]);

  const {
    position, chat, unanswered, refused, behind, isFollowedInAnotherTab
  } = following.heardAbout(held, {id, player});
  const theFollowedGame = useMemo((): TheFollowedGame =>
    ({isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab}),
  [isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab]);
  return <TheFollowedGame.Provider value={theFollowedGame}>{children}</TheFollowedGame.Provider>;
};
