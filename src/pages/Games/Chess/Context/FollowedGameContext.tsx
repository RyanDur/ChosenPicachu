import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {gameSetUp} from '../gameSetUp';
import {useKeptGames} from '../kept';
import {GameNews, lichessGameId, usePlayer} from '../lichess';
import {useBoardAsked} from '../useBoardAsked';
import {following} from './following';
import {notSaid} from './notSaid';
import {saying, WhereTheLogIs} from './saying';
import {TheFollowedGame} from './theFollowedGame';
import {TheLine} from './theLine';
import {useWaitForLichess} from './useWaitForLichess';

export const FollowedGameContext: FC<PropsWithChildren> = ({children}) => {
  const {asked: id} = useBoardAsked();
  const {gameOn, typeOf, isAnothers} = useKeptGames();
  const {signedInAs, followsGame, readsChatWhileWaiting, saysInTheGame} = usePlayer();
  const player = signedInAs().orElse('');
  const isOnLichess = not(isAnothers(id))
    && typeOf(id).map(type => type === 'online').orElse(lichessGameId.isWrittenLikeOne(id));
  const follows = isOnLichess && has(player);
  const opponent = gameOn(id).mBind(gameSetUp.personAcross);
  const [held, dispatch] = useReducer(following.reduce, following.initial);
  const hears = (news: GameNews): void => dispatch(following.told({asked: {id, player}, news}));

  const {
    position, chat, saying: line, unanswered, refused, behind, isFollowedInAnotherTab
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

  useWaitForLichess(saying.isWaitedFor(line) && not(has(behind)), () =>
    dispatch(following.lineUnheard({asked: {id, player}})));

  const sendWaits = saying.isOut(line);

  const words = line.typed.trim();

  const canBeSent = not(sendWaits || words === '');

  const says = (): void => {
    if (not(canBeSent)) return;
    const sent = saying.lineAfter(maybe(chat).orElse({lines: []}), words);
    dispatch(following.lineSent({asked: {id, player}, line: sent}));
    saysInTheGame({id, words})
      .onSuccess(() => dispatch(following.lineTaken({asked: {id, player}, line: sent})))
      .onFailure(why => dispatch(following.lineNotTaken({asked: {id, player}, line: sent, why})));
  };

  const theLine = {
    typed: line.typed,
    sendWaits,
    canBeSent,
    logFollowsTheLine: saying.logFollowsTheLine(line),
    notSaid: saying.whyNot(line).map(notSaid.said).orElse(''),
    types: (words: string) => dispatch(following.lineTyped({asked: {id, player}, typed: words})),
    says,
    logStopsFollowing: () => dispatch(following.logStoppedFollowing({asked: {id, player}})),
    logMoves: (where: WhereTheLogIs) => dispatch(following.logMoved({asked: {id, player}, ...where}))
  };
  return <TheFollowedGame.Provider value={theFollowedGame}>
    <TheLine.Provider value={theLine}>{children}</TheLine.Provider>
  </TheFollowedGame.Provider>;
};
