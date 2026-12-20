import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {useDecodedSearchParams} from '@navigation/search-params';
import {game, scoreSheet} from '../model';
import {useKeptGames} from '../kept';
import {chessPlaces} from '../chessPlaces';
import {gameSetUp} from '../gameSetUp';
import {openedGame} from '../openedGame';
import {notKept} from './notKept';
import {openGame} from './openGame';
import {sentences} from './sentences';
import {TheGame} from './theGame';
import {useMoveShown} from './useMoveShown';

export const ChessGameContext: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const keptSoFar = isKept(id);
  const {'games-board': asked, keep: keepInTheAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const [kind] = useState(() => openedGame.kindOf(gameOn(id)));
  const [store] = useState(() => openGame({
    opened: openedGame.from(gameOn(id)),
    keep: ({moves, ending}) => keep({...kind, id, lastPlayed: Date.now(), moves, ending})
  }));
  const open = useSyncExternalStore(store.subscribe, () => store.state, () => store.state);
  const nameTheGame = useEffectEvent(() => {
    if (asked === chessPlaces.newGame) keepInTheAddress({'games-board': id}, {replace: true});
  });

  useEffect(() => store.onKept(() => nameTheGame()), [store]);

  useEffect(() => onPlayedElsewhere(id, kept => store.dispatch(game.playedElsewhere(kept))),
    [id, onPlayedElsewhere, store]);

  const {played} = open;
  const sheet = useMemo(() => scoreSheet.of(played.moves), [played.moves]);
  const ended = useMemo(() => game.read(played).hasEnded(), [played]);
  const {at, goneBack, whenJustGoneTo, goTo, slideTo, playing, playOrStop} = useMoveShown(played, ended);
  const reading = useMemo(() => game.read(played, goneBack), [played, goneBack]);
  const theGame = {
    id,
    kind,
    played,
    movesWhenLastPlayedHere: open.movesWhenLastPlayedHere,
    reading,
    sheet,
    moveShown: at,
    heard: sentences.joined(
      whenJustGoneTo(sheet.after(at).said).orElse(gameSetUp.heard(kind, reading)),
      notKept.heard(open, keptSoFar)
    ),
    goTo,
    slideTo,
    playing,
    playOrStop,
    notKeptSaid: notKept.said(open, keptSoFar),
    dispatch: store.dispatch
  };
  return <TheGame.Provider value={theGame}>{children}</TheGame.Provider>;
};
