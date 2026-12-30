import {success} from '@ryandur/sand';
import {store} from '@components/store';
import {Game, GameRecord} from '@components/chess/game';
import {TimeLeft} from '@components/chess/clock';
import {GameKeeper} from '../gameKeeping';

type KeptRecord = Parameters<GameKeeper>[0];

type KeptTime = {readonly moves: number; readonly timeLeft?: TimeLeft};

export const keptRecords = () => {
  const written = store<readonly KeptRecord[], KeptRecord>({
    slice: {initial: [], reduce: (all, record) => [...all, record]}
  });
  const keep: GameKeeper = record => {
    written.dispatch(record);
    return success(undefined);
  };
  return {
    keep,
    moves: (): readonly Game['moves'][] => written.state.map(({moves}) => moves),
    games: (): readonly GameRecord[] => written.state.map(({moves, ending}) => ({moves, ending})),
    times: (): readonly KeptTime[] => written.state.map(({moves, timeLeft}) => ({moves: moves.length, timeLeft}))
  };
};
