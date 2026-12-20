import {unions} from '@components/unions';
import {GameKind} from './kept';
import {pieces, Side} from './model';

const title = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'White against Black',
  computer: (): string => 'You against the computer'
});

const tags = (kind: GameKind): readonly string[] => unions.caseOf(kind, 'type', {
  local: ({type}): readonly string[] => [type],
  computer: ({level, side}): readonly string[] => [`computer, level ${level}`, side]
});

const toMove = (kind: GameKind, turn: Side): string => unions.caseOf(kind, 'type', {
  local: (): string => `${pieces.sideNamed(turn)} to move`,
  computer: ({side}): string => side === turn ? 'your move' : 'Computer to move'
});

const removalAsked = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'Remove this game? It cannot be brought back.',
  computer: (): string => 'Remove this game from this browser? It stays open on Lichess.'
});

export const gameSetUp = {title, tags, toMove, removalAsked};
