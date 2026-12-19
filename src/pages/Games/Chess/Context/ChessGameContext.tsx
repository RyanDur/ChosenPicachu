import {FC, PropsWithChildren, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore} from 'react';
import {useDecodedSearchParams} from '@navigation/search-params';
import {game} from '../model';
import {useKeptGames} from '../kept';
import {chessPlaces} from '../chessPlaces';
import {openedGame} from '../openedGame';
import {heardTogether} from './heardTogether';
import {notKept} from './notKept';
import {openGame} from './openGame';
import {TheGame} from './theGame';

export const ChessGameContext: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const keptSoFar = isKept(id);
  const {'games-board': asked, keep: keepInTheAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const [store] = useState(() => openGame({
    opened: openedGame.from(gameOn(id)),
    keep: ({moves, ending}) => keep({id, lastPlayed: Date.now(), moves, ending})
  }));
  const open = useSyncExternalStore(store.subscribe, () => store.state, () => store.state);
  const nameTheGame = useEffectEvent(() => {
    if (asked === chessPlaces.newGame) keepInTheAddress({'games-board': id}, {replace: true});
  });

  useEffect(() => store.onKept(() => nameTheGame()), [store]);

  useEffect(() => onPlayedElsewhere(id, kept => store.dispatch(game.playedElsewhere(kept))),
    [id, onPlayedElsewhere, store]);

  const theGame = useMemo(() => {
    const reading = game.read(open.played);
    return {
      played: open.played,
      movesWhenLastPlayedHere: open.movesWhenLastPlayedHere,
      reading,
      notKeptSaid: notKept.said(open, keptSoFar),
      heard: heardTogether(reading.heard(), notKept.heard(open, keptSoFar)),
      dispatch: store.dispatch
    };
  }, [keptSoFar, open, store]);
  return <TheGame.Provider value={theGame}>{children}</TheGame.Provider>;
};
