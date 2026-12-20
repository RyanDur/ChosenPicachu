import {Maybe, not} from '@ryandur/sand';
import {game, Game} from './model';
import {KeptGame} from './kept';

const hasEnded = (kept: KeptGame): boolean => game.read(game.comeBackTo(kept)).hasEnded();

export const openedGame = {
  from: (kept: Maybe<KeptGame>): Game => kept.map(game.comeBackTo).orElse(game.start),
  stillGoingFirst: (games: readonly KeptGame[]): readonly KeptGame[] =>
    [...games.filter(kept => not(hasEnded(kept))), ...games.filter(hasEnded)]
};
