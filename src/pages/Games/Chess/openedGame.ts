import {Maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from './model';
import {GameKind, KeptGame} from './kept';

const hasEnded = (kept: KeptGame): boolean => game.read(game.comeBackTo(kept)).hasEnded();

const local: GameKind = {type: 'local'};

export const openedGame = {
  kindOf: (kept: Maybe<GameKind>): GameKind => kept.map(found => unions.caseOf(found, 'type', {
    local: (): GameKind => local,
    computer: ({type, level, side}): GameKind => ({type, level, side})
  })).orElse(local),
  from: (soFar: Maybe<SoFar>): Game => soFar.map(game.comeBackTo).orElse(game.start),
  stillGoingFirst: (games: readonly KeptGame[]): readonly KeptGame[] =>
    [...games.filter(kept => not(hasEnded(kept))), ...games.filter(hasEnded)]
};
