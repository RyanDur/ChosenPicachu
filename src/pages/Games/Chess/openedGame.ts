import {Maybe, maybe} from '@ryandur/sand';
import {game, Game} from './model';
import {KeptGame} from './kept';

const opened = ({moves, ending}: KeptGame): Game => {
  const place = maybe(moves[moves.length - 1]).map(({to}) => to).orElse(game.start.place);
  return {...game.start, place, moves, ending};
};

export const openedGame = {
  from: (kept: Maybe<KeptGame>): Game => kept.map(opened).orElse(game.start),
  hasEnded: (kept: KeptGame): boolean => game.read(opened(kept)).hasEnded()
};
