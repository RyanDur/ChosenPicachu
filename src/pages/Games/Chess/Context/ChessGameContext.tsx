import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {has, not} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {game, scoreSheet} from '../model';
import {KeptGame, useKeptGames} from '../kept';
import {chessPlaces} from '../chessPlaces';
import {openedGame} from '../openedGame';
import {useMovesCard} from '../useMovesCard';
import {notKept} from './notKept';
import {openGame} from './openGame';
import {sentences} from './sentences';
import {TheGame} from './theGame';
import {useMoveShown} from './useMoveShown';

export const ChessGameContext: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const keptSoFar = isKept(id);
  const {'games-board': asked, keep: keepInTheAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const {shown} = useMovesCard();
  const [store] = useState(() => openGame({
    opened: openedGame.from(gameOn(id)),
    keep: ({moves, ending}) => keep({id, lastPlayed: Date.now(), moves, ending})
  }));
  const open = useSyncExternalStore(store.subscribe, () => store.state, () => store.state);
  const nameTheGame = useEffectEvent(() => {
    if (asked === chessPlaces.newGame) keepInTheAddress({'games-board': id}, {replace: true});
  });

  const followTheOtherTab = useEffectEvent((kept: KeptGame) =>
    store.dispatch(game.playedElsewhere(kept, {detailsHidden: not(shown)})));

  useEffect(() => store.onKept(() => nameTheGame()), [store]);

  useEffect(() => onPlayedElsewhere(id, kept => followTheOtherTab(kept)), [id, onPlayedElsewhere]);

  const {played} = open;
  const sheet = useMemo(() => scoreSheet.of(played.moves), [played.moves]);
  const ended = useMemo(() => game.read(played).hasEnded(), [played]);
  const {at, goneBack, whenJustGoneTo, goTo, slideTo} = useMoveShown(played, ended);
  const reading = useMemo(() => game.read(played, goneBack), [played, goneBack]);
  const gameHeard = whenJustGoneTo(sheet.after(at).said).orElse(reading.heard());
  const notKeptHeard = notKept.heard(open, keptSoFar);
  const theGame = {
    id,
    played,
    movesWhenLastPlayedHere: open.movesWhenLastPlayedHere,
    reading,
    sheet,
    moveShown: at,
    heard: has(notKeptHeard) ? sentences.ended(gameHeard) : gameHeard,
    notKeptHeard,
    goTo,
    slideTo,
    notKeptSaid: notKept.said(open, keptSoFar),
    dispatch: store.dispatch
  };
  return <TheGame.Provider value={theGame}>{children}</TheGame.Provider>;
};
