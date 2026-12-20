import {Maybe, not, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from './model';
import {GameKind, KeptGame} from './kept';

const from = (kind: GameKind, soFar: Maybe<SoFar>): Game => game.comeBackTo({
  ...soFar.map(({moves, ending}): SoFar => ({moves, ending})).orElse({moves: []}),
  judge: kind.type === 'computer' ? 'lichess' : undefined
});

const hasEnded = (kept: KeptGame): boolean => game.read(from(kept, some(kept))).hasEnded();

const local: GameKind = {type: 'local'};

export const openedGame = {
  kindOf: (kept: Maybe<GameKind>): GameKind => kept.map(found => unions.caseOf(found, 'type', {
    local: (): GameKind => local,
    computer: ({type, level, side}): GameKind => ({type, level, side})
  })).orElse(local),
  from,
  stillGoingFirst: (games: readonly KeptGame[]): readonly KeptGame[] =>
    [...games.filter(kept => not(hasEnded(kept))), ...games.filter(hasEnded)]
};
