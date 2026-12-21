import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {gameSetUp} from '../gameSetUp';
import {useKeptGames} from '../kept';
import {GameNews, lichessGameId, usePlayer} from '../lichess';
import {useBoardAsked} from '../useBoardAsked';
import {following} from './following';
import {TheFollowedGame} from './theFollowedGame';

export const FollowedGameContext: FC<PropsWithChildren> = ({children}) => {
  const {asked: id} = useBoardAsked();
  const {gameOn, typeOf, isAnothers} = useKeptGames();
  const {signedInAs, followsGame, readsChatWhileWaiting} = usePlayer();
  const player = signedInAs().orElse('');
  const isOnLichess = not(isAnothers(id))
    && typeOf(id).map(type => type === 'online').orElse(lichessGameId.isWrittenLikeOne(id));
  const follows = isOnLichess && has(player);
  const opponent = gameOn(id).mBind(gameSetUp.personAcross);
  const [held, dispatch] = useReducer(following.reduce, following.initial);
  const hears = (news: GameNews): void => dispatch(following.told({id, player}, news));

  const {
    position, chat, unanswered, refused, behind, isFollowedInAnotherTab
  } = following.heardAbout(held, {id, player});

  const shown = useEffectEvent(() => maybe(chat).map(({lines}) => lines).orElse([]));

  const startsFollowing = useEffectEvent(() => followsGame({id, shown}, hears));

  useEffect(() => follows ? startsFollowing() : undefined, [id, player, follows]);

  const opponentWhileWaiting = isFollowedInAnotherTab ? opponent.orElse('') : '';

  const readsTheChat = useEffectEvent((name: string) => readsChatWhileWaiting({id, opponent: name}, hears));

  useEffect(() => has(opponentWhileWaiting) ? readsTheChat(opponentWhileWaiting) : undefined,
    [id, player, opponentWhileWaiting]);

  const theFollowedGame = useMemo((): TheFollowedGame =>
    ({isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab}),
  [isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab]);
  return <TheFollowedGame.Provider value={theFollowedGame}>{children}</TheFollowedGame.Provider>;
};
