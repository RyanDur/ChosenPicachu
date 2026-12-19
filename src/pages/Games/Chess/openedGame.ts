import {Maybe} from '@ryandur/sand';
import {game, Game} from './model';
import {KeptGame} from './kept';

export const openedGame = {
  from: (kept: Maybe<KeptGame>): Game => kept.map(game.comeBackTo).orElse(game.start),
  hasEnded: (kept: KeptGame): boolean => game.read(game.comeBackTo(kept)).hasEnded()
};
