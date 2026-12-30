import {store} from '@components/store';
import {Square} from '@components/chess';
import {game, gameChange} from '@components/chess/game';
import {openGameChange} from '../openGameChange';
import {openGameStore} from '../openGameStore';
import {keptRecords} from './keptRecords';
import {oneMinute} from './oneMinute';

export const timedOpenGame = ({secondsAdded = 0} = {}) => {
  const time = store<number, number>({slice: {initial: 0, reduce: (now, milliseconds) => now + milliseconds}});
  const kept = keptRecords();
  const open = openGameStore({
    opened: game.start,
    isKept: false,
    clock: {secondsAdded, left: {white: oneMinute, black: oneMinute}},
    now: () => time.state,
    keep: kept.keep
  });
  const plays = (from: Square, to: Square): void => {
    open.dispatch(gameChange.pressed({square: from}));
    open.dispatch(gameChange.pressed({square: to}));
  };
  open.dispatch(openGameChange.entered({at: time.state}));
  return {
    open,
    plays,
    passes: time.dispatch,
    bothMoveOnce: () => {
      plays('e2', 'e4');
      plays('e7', 'e5');
    },
    left: () => open.state.clock?.left,
    lastKept: () => kept.times()[kept.times().length - 1]
  };
};
