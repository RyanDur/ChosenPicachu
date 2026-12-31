import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useReducer, useState, useSyncExternalStore} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {Square} from '@components/chess';
import {scoreSheet} from '@components/chess/scoreSheet';
import {gameChange, gameReading, GameRecord} from '@components/chess/game';
import {LagReason, useGameActs} from '@components/lichess';
import {addressClock, useClockSetting, chessPlaces} from '../chessAddress';
import {recordedGame} from '../recordedGame';
import {useKeptGames} from '../keptGames';
import {gameKind} from '../gameKind';
import {gameWords} from '../gameWords';
import {useFocusPlace} from '../keyboardFocus';
import {draws} from './draws';
import {useFollowedGame} from './followedGame';
import {boardFocus, movesFocus} from './gameFocus';
import {gameClock, keepFailures, openGame, openGameChange, useRunningClock, useUnheardDraw} from './openGame';
import {joinedSentences} from './joinedSentences';
import {ChessGameContext} from './chessGameContext';
import {useGameKind} from './useGameKind';
import {useShownMove} from './shownMove';

const behindSaid: Readonly<Record<LagReason, string>> = {
  silent: 'Lichess stopped answering, so this board may be behind. Trying again.',
  busy: 'Lichess is busy, so this board may be behind. Trying again in a minute.'
};

export const ChessGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const {position, behind, isFollowedInAnotherTab} = useFollowedGame();
  const {kindOr} = useGameKind(id);
  const {playsMove, resignsGame, agreesToDraw, declinesDraw} = useGameActs();
  const keptSoFar = isKept(id);
  const {'games-board': asked, keep: keepInAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const {clock} = useClockSetting();
  const [kind] = useState(() => kindOr({type: 'local', clock}));
  const [store] = useState(() => openGame({
    opened: recordedGame.of(kind, gameOn(id)
      .map((kept): GameRecord => kept)
      .or(() => maybe(position))),
    isKept: keptSoFar,
    clock: gameClock.from(kind.clock, gameOn(id).mBind(kept => maybe(kept.timeLeft))
      .or(() => maybe(position).mBind(sent => maybe(sent.timeLeft))).orElse(undefined)).orElse(undefined),
    keep: ({moves, ending, timeLeft, everKept}) =>
      keep({...kind, id, lastPlayed: Date.now(), moves, ending, timeLeft}, {everKept}),
    plays: gameKind.isPlayedHere(kind) ? undefined : move => playsMove({id, move}),
    resigns: () => resignsGame(id),
    asksAboutDraw: asked => ({offering: agreesToDraw, accepting: agreesToDraw, declining: declinesDraw})[asked](id)
  }));
  const open = useSyncExternalStore(store.subscribe, () => store.state, () => store.state);
  const nameGame = useEffectEvent(() => {
    if (asked !== chessPlaces.newGame) return;
    keepInAddress({'games-board': id}, {replace: true, without: addressClock.names});
  });

  useEffect(() => store.onKept(() => nameGame()), [store]);

  useEffect(() => onPlayedElsewhere(id, kept => {
    maybe(kept.timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: Date.now()})));
    store.dispatch(gameChange.playedElsewhere({record: kept}));
  }),
  [id, onPlayedElsewhere, store]);

  useEffect(() => {
    maybe(position).map(({moves, ending, timeLeft, side, drawOfferedBy}) => {
      maybe(timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: Date.now()})));
      store.dispatch(openGameChange.followed({record: {moves, ending}, offered: maybe(drawOfferedBy)
        .map(by => ({by, isPlayers: by === side})).orElse(undefined)}));
    });
  }, [position, store]);

  useRunningClock(store, open);
  useUnheardDraw(store, open, has(behind));

  const {played} = open;
  const sheet = useMemo(() => scoreSheet.of(played.moves), [played.moves]);
  const ended = useMemo(() => gameReading.of(played).hasEnded(), [played]);
  const {at, replayPoint, whenJustReplayed, goTo, slideTo, playing, playOrStop, slid} = useShownMove(played, ended);
  const reading = useMemo(() => gameReading.of(played, replayPoint), [played, replayPoint]);
  const [movesFocused, dispatchMovesFocus] = useReducer(movesFocus.reduce, movesFocus.initial);
  const [boardFocused, dispatchBoardFocus] = useReducer(boardFocus.reduce, boardFocus.initial);
  const region = useFocusPlace({preventScroll: true});
  const chatHeading = useFocusPlace({preventScroll: true});
  const mayBeBehind = maybe(ended ? undefined : behind).map(why => behindSaid[why]).orElse('');
  const drawSaid = draws.said(open.draws, played.moves, gameWords.opponentNamed(kind));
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
    heard: joinedSentences.of(
      whenJustReplayed(sheet.after(at).said).orElse(gameWords.heard(kind, reading, drawSaid)),
      joinedSentences.of(keepFailures.heard(open, keptSoFar), mayBeBehind)
    ),
    goTo,
    slideTo,
    playing,
    playOrStop,
    pieceSlid: () => {
      slid();
      store.dispatch(gameChange.slid());
    },
    focusInMoves: {
      on: (at: number) => movesFocus.on(movesFocused, at),
      sends: (at: number) => dispatchMovesFocus(movesFocus.sent({at})),
      cameIn: () => dispatchMovesFocus(movesFocus.cameIn())
    },
    focusOnBoard: {
      on: (square: Square) => boardFocus.on(boardFocused, square),
      stepped: (from: Square, to: Square) => dispatchBoardFocus(boardFocus.stepped({from, to})),
      sends: (square: Square) => dispatchBoardFocus(boardFocus.sent({square})),
      cameIn: () => dispatchBoardFocus(boardFocus.cameIn())
    },
    region,
    chatHeading,
    warned: joinedSentences.of(keepFailures.said(open, keptSoFar), mayBeBehind),
    isResigning: open.isResigning,
    resigns: () => store.dispatch(openGameChange.resignationChosen()),
    draw: {
      isOffered: not(ended) && draws.isOffered(open.draws, played.moves),
      mayOffer: gameKind.isAgainstPerson(kind) && open.hasHeardFromLichess && not(ended)
        && draws.mayOffer(open.draws, played.moves),
      said: drawSaid,
      offers: () => store.dispatch(openGameChange.drawAsked({asked: 'offering'})),
      accepts: () => store.dispatch(openGameChange.drawAsked({asked: 'accepting'})),
      declines: () => store.dispatch(openGameChange.drawAsked({asked: 'declining'}))
    },
    dispatch: store.dispatch
  };
  return <ChessGameContext.Provider value={heldChessGame}>{children}</ChessGameContext.Provider>;
};
