import {FC, PropsWithChildren, useEffect, useEffectEvent, useState, useSyncExternalStore} from 'react';
import {has, maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {usePageTime} from '@page/pageTime';
import {gameChange, GameRecord} from '@components/chess/game';
import {useGameActs} from '@components/lichess';
import {addressClock, chessPlaces, useClockSetting} from '../../chessAddress';
import {gameKind} from '../../gameKind';
import {useKeptGames} from '../../keptGames';
import {recordedGame} from '../../recordedGame';
import {useFollowedGame} from '../followedGame';
import {useGameKind} from '../useGameKind';
import {gameClock} from './gameClock';
import {openGameChange} from './openGameChange';
import {OpenGameContext} from './openGameContext';
import {openGameStore} from './openGameStore';
import {useRunningClock} from './useRunningClock';
import {useUnheardDraw} from './useUnheardDraw';

export const OpenGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const {gameOn, isKept, keep, onPlayedElsewhere} = useKeptGames();
  const {position, behind} = useFollowedGame();
  const {kindOr} = useGameKind(id);
  const {playsMove, resignsGame, agreesToDraw, declinesDraw} = useGameActs();
  const {'games-board': asked, keep: keepInAddress} = useDecodedSearchParams(chessPlaces.boardParam);
  const {clock} = useClockSetting();
  const time = usePageTime();
  const [kind] = useState(() => kindOr({type: 'local', clock}));
  const [store] = useState(() => openGameStore({
    opened: recordedGame.of(kind, gameOn(id)
      .map((kept): GameRecord => kept)
      .or(() => maybe(position))),
    isKept: isKept(id),
    now: time.now,
    clock: gameClock.from(kind.clock, gameOn(id).mBind(kept => maybe(kept.timeLeft))
      .or(() => maybe(position).mBind(sent => maybe(sent.timeLeft))).orElse(undefined)).orElse(undefined),
    keep: ({moves, ending, timeLeft, everKept}) =>
      keep({...kind, id, lastPlayed: time.now(), moves, ending, timeLeft}, {everKept}),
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
    maybe(kept.timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: time.now()})));
    store.dispatch(gameChange.playedElsewhere({record: kept}));
  }),
  [id, onPlayedElsewhere, store, time]);

  useEffect(() => {
    maybe(position).map(({moves, ending, timeLeft, side, drawOfferedBy}) => {
      maybe(timeLeft).map(left => store.dispatch(openGameChange.timeTold({left, at: time.now()})));
      store.dispatch(openGameChange.followed({record: {moves, ending}, offered: maybe(drawOfferedBy)
        .map(by => ({by, isPlayers: by === side})).orElse(undefined)}));
    });
  }, [position, store, time]);

  useRunningClock(store, open);
  useUnheardDraw(store, open, has(behind));

  return <OpenGameContext.Provider value={{...open, id, kind, dispatch: store.dispatch}}>
    {children}
  </OpenGameContext.Provider>;
};
