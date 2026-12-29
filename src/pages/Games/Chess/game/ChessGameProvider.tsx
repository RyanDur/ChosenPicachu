import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer, useState, useSyncExternalStore} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {game, scoreSheet, SoFar, Square} from '@components/chess';
import {usePlayer} from '@components/lichess';
import {clockInTheAddress} from '../clockInTheAddress';
import {useClockChosen} from '../useClockChosen';
import {useKeptGames} from '../keptGames';
import {chessPlaces} from '../chessPlaces';
import {gameSetUp} from '../gameSetUp';
import {openedGame} from '../openedGame';
import {usePlaceForTheFocus} from '../usePlaceForTheFocus';
import {draws} from './draws';
import {WhyBehind, useFollowedGame} from './followedGame';
import {gameClock} from './gameClock';
import {boardFocus} from './boardFocus';
import {movesFocus} from './movesFocus';
import {notKept} from './notKept';
import {openGame} from './openGame';
import {openGameChange} from './openGameChange';
import {sentences} from './sentences';
import {ChessGameContext} from './chessGameContext';
import {useGameKind} from './useGameKind';
import {useMoveShown} from './useMoveShown';
import {useRunningClock} from './useRunningClock';
import {useUnheardDraw} from './useUnheardDraw';

const behindSaid: Readonly<Record<WhyBehind, string>> = {
  silent: 'Lichess stopped answering, so this board may be behind. Trying again.',
  busy: 'Lichess is busy, so this board may be behind. Trying again in a minute.'
};

export const ChessGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const {position, behind, isFollowedInAnotherTab} = useFollowedGame();
  const {kindOr} = useGameKind(id);
  const {playsMove, resignsGame, agreesToADraw, declinesADraw} = usePlayer();
  const keptSoFar = isKept(id);
  const {'games-board': asked, keep: keepInTheAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const {clock} = useClockChosen();
  const [kind] = useState(() => kindOr({type: 'local', clock}));
  const [store] = useState(() => openGame({
    opened: openedGame.from(kind, gameOn(id)
      .map((kept): SoFar => kept)
      .or(() => maybe(position))),
    isKept: keptSoFar,
    clock: gameClock.from(kind.clock, gameOn(id).mBind(kept => maybe(kept.timeLeft))
      .or(() => maybe(position).mBind(sent => maybe(sent.timeLeft))).orElse(undefined)).orElse(undefined),
    keep: ({moves, ending, timeLeft, everKept}) =>
      keep({...kind, id, lastPlayed: Date.now(), moves, ending, timeLeft}, {everKept}),
    plays: gameSetUp.isPlayedHere(kind) ? undefined : move => playsMove({id, move}),
    resigns: () => resignsGame(id),
    asksAboutADraw: asked => ({offering: agreesToADraw, accepting: agreesToADraw, declining: declinesADraw})[asked](id)
  }));
  const open = useSyncExternalStore(store.subscribe, () => store.state, () => store.state);
  const nameTheGame = useEffectEvent(() => {
    if (asked !== chessPlaces.newGame) return;
    keepInTheAddress({'games-board': id}, {replace: true, without: clockInTheAddress.names});
  });

  useEffect(() => store.onKept(() => nameTheGame()), [store]);

  useEffect(() => onPlayedElsewhere(id, kept => {
    maybe(kept.timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: Date.now()})));
    store.dispatch(game.playedElsewhere({soFar: kept}));
  }),
  [id, onPlayedElsewhere, store]);

  useEffect(() => {
    maybe(position).map(({moves, ending, timeLeft, side, drawOfferedBy}) => {
      maybe(timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: Date.now()})));
      store.dispatch(openGameChange.followed({soFar: {moves, ending}, offered: maybe(drawOfferedBy)
        .map(by => ({by, isPlayers: by === side})).orElse(undefined)}));
    });
  }, [position, store]);

  useRunningClock(store, open);
  useUnheardDraw(store, open, has(behind));

  const {played} = open;
  const sheet = useMemo(() => scoreSheet.of(played.moves), [played.moves]);
  const ended = useMemo(() => game.read(played).hasEnded(), [played]);
  const {at, goneBack, whenJustGoneTo, goTo, slideTo, playing, playOrStop, slid} = useMoveShown(played, ended);
  const reading = useMemo(() => game.read(played, goneBack), [played, goneBack]);
  const [movesFocused, dispatchMovesFocus] = useReducer(movesFocus.reduce, movesFocus.initial);
  const [boardFocused, dispatchBoardFocus] = useReducer(boardFocus.reduce, boardFocus.initial);
  const region = usePlaceForTheFocus({preventScroll: true});
  const chatHeading = usePlaceForTheFocus({preventScroll: true});
  const mayBeBehind = maybe(ended ? undefined : behind).map(why => behindSaid[why]).orElse('');
  const drawSaid = draws.said(open.draws, played.moves, gameSetUp.opponentNamed(kind));
  const heldChessGame = {
    id,
    kind,
    played,
    hasCaughtUp: open.hasHeardFromLichess || isFollowedInAnotherTab,
    timeLeft: maybe(open.clock).map(({left}) => left).orElse(undefined),
    movesMadeHere: open.movesMadeHere,
    reading,
    sheet,
    moveShown: at,
    heard: sentences.joined(
      whenJustGoneTo(sheet.after(at).said).orElse(gameSetUp.heard(kind, reading, drawSaid)),
      sentences.joined(notKept.heard(open, keptSoFar), mayBeBehind)
    ),
    goTo,
    slideTo,
    playing,
    playOrStop,
    pieceSlid: () => {
      slid();
      store.dispatch(game.slid());
    },
    focusInTheMoves: {
      on: (at: number) => movesFocus.on(movesFocused, at),
      sends: (at: number) => dispatchMovesFocus(movesFocus.sent({at})),
      cameIn: () => dispatchMovesFocus(movesFocus.cameIn())
    },
    focusOnTheBoard: {
      on: (square: Square) => boardFocus.on(boardFocused, square),
      stepped: (from: Square, to: Square) => dispatchBoardFocus(boardFocus.stepped({from, to})),
      sends: (square: Square) => dispatchBoardFocus(boardFocus.sent({square})),
      cameIn: () => dispatchBoardFocus(boardFocus.cameIn())
    },
    region,
    chatHeading,
    warned: sentences.joined(notKept.said(open, keptSoFar), mayBeBehind),
    isResigning: open.isResigning,
    resigns: () => store.dispatch(openGameChange.resignationChosen()),
    draw: {
      isOffered: not(ended) && draws.isOffered(open.draws, played.moves),
      mayOffer: gameSetUp.isAgainstAPerson(kind) && open.hasHeardFromLichess && not(ended)
        && draws.mayOffer(open.draws, played.moves),
      said: drawSaid,
      offers: () => store.dispatch(openGameChange.askedAboutADraw({asked: 'offering'})),
      accepts: () => store.dispatch(openGameChange.askedAboutADraw({asked: 'accepting'})),
      declines: () => store.dispatch(openGameChange.askedAboutADraw({asked: 'declining'}))
    },
    dispatch: store.dispatch
  };
  return <ChessGameContext.Provider value={heldChessGame}>{children}</ChessGameContext.Provider>;
};
