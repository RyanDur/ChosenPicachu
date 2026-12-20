import {Maybe, not, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {game, Game, SoFar} from './model';
import {GameKind, KeptGame} from './kept';

const judgeOf = (kind: GameKind, soFar: SoFar): Game['judge'] => unions.caseOf(kind, 'type', {
  local: (): Game['judge'] => undefined,
  computer: (): Game['judge'] => game.read(game.comeBackTo(soFar)).hasEnded() ? undefined : 'lichess'
});

const from = (kind: GameKind, found: Maybe<SoFar>): Game => {
  const soFar = found.map(({moves, ending}): SoFar => ({moves, ending})).orElse({moves: []});
  return game.comeBackTo({...soFar, judge: judgeOf(kind, soFar)});
};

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
