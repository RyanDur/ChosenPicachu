import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {lichessGameId, usePlayer} from '@components/lichess';
import {GameNews} from '@components/lichess/followedGame';
import {gameSetUp} from '../../gameSetUp';
import {useKeptGames} from '../../keptGames';
import {useBoardAsked} from '../../chessAddress';
import {followedGameState} from './followedGameState';
import {unsaidReasons} from './unsaidReasons';
import {chatComposer} from './chatComposer';
import {FollowedGame, FollowedGameContext} from './followedGameContext';
import {ChatDraftContext} from './chatDraftContext';
import {useWaitForLichess} from '../useWaitForLichess';

export const FollowedGameProvider: FC<PropsWithChildren> = ({children}) => {
  const id = useBoardAsked();
  const {gameOn, typeOf, isAnothers} = useKeptGames();
  const {signedInAs, followsGame, readsChatWhileWaiting, saysInTheGame} = usePlayer();
  const player = signedInAs().orElse(undefined);
  const isOnLichess = not(isAnothers(id))
    && typeOf(id).map(type => type === 'online').orElse(lichessGameId.isWrittenLikeOne(id));
  const follows = isOnLichess && has(player);
  const opponent = gameOn(id).mBind(gameSetUp.personAcross);
  const [held, dispatch] = useReducer(followedGameState.reduce, followedGameState.initial);
  const hears = (news: GameNews): void => dispatch(followedGameState.told({asked: {id, player}, news}));

  const {
    position, chat, composer, unanswered, refused, behind, isFollowedInAnotherTab
  } = followedGameState.heardAbout(held, {id, player});

  const shown = useEffectEvent(() => maybe(chat).map(({lines}) => lines).orElse([]));

  const startsFollowing = useEffectEvent(() => followsGame({id, shown}, hears));

  useEffect(() => follows ? startsFollowing() : undefined, [id, player, follows]);

  const opponentWhileWaiting = isFollowedInAnotherTab ? opponent.orElse('') : '';

  const readsTheChat = useEffectEvent((name: string) => readsChatWhileWaiting({id, opponent: name}, hears));

  useEffect(() => has(opponentWhileWaiting) ? readsTheChat(opponentWhileWaiting) : undefined,
    [id, player, opponentWhileWaiting]);

  const followedGame = useMemo((): FollowedGame =>
    ({isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab}),
  [isOnLichess, position, chat, unanswered, refused, behind, isFollowedInAnotherTab]);

  useWaitForLichess(chatComposer.isWaitedFor(composer) && not(has(behind)), () =>
    dispatch(followedGameState.lineUnheard({asked: {id, player}})));

  const sendWaits = chatComposer.isOut(composer);

  const words = composer.typed.trim();

  const canBeSent = not(sendWaits || words === '');

  const says = (): void => {
    if (not(canBeSent)) return;
    const sent = chatComposer.lineAfter(maybe(chat).orElse({lines: []}), words);
    dispatch(followedGameState.lineSent({asked: {id, player}, line: sent}));
    saysInTheGame({id, words})
      .onSuccess(() => dispatch(followedGameState.lineTaken({asked: {id, player}, line: sent})))
      .onFailure(why => dispatch(followedGameState.lineNotTaken({asked: {id, player}, line: sent, why})));
  };

  const chatDraft = {
    typed: composer.typed,
    sendWaits,
    canBeSent,
    notSaid: chatComposer.whyNot(composer).map(unsaidReasons.said).orElse(''),
    types: (words: string) => dispatch(followedGameState.lineTyped({asked: {id, player}, typed: words})),
    says
  };
  return <FollowedGameContext.Provider value={followedGame}>
    <ChatDraftContext.Provider value={chatDraft}>{children}</ChatDraftContext.Provider>
  </FollowedGameContext.Provider>;
};
