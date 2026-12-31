import {maybe, Maybe, not, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Clock} from '@components/chess/clock';
import {Reading} from '@components/chess/game';
import {Side} from '@components/chess/pieces';
import type {Opponent, Pairing} from '@components/lichess';

export type GameKind = {readonly type: 'local'; readonly clock?: Clock} | {
  readonly type: 'online';
  readonly opponent: Opponent;
  readonly side: Side;
  readonly clock?: Clock;
};

export type BottomSide = Side | 'neither';

const of = (kind: Maybe<GameKind>): GameKind => kind.map(found => unions.caseOf(found, {
  local: ({type, clock}): GameKind => ({type, clock}),
  online: ({type, opponent, side, clock}): GameKind => ({type, opponent, side, clock})
})).orElse({type: 'local'});

const online = ({opponent, side, clock}: Pairing): GameKind => ({type: 'online', opponent, side, clock});

const personAcross = (kind: GameKind): Maybe<string> => unions.caseOf(kind, {
  local: (): Maybe<string> => nothing(),
  online: ({opponent}): Maybe<string> => unions.caseOf(opponent, {
    computer: (): Maybe<string> => nothing(),
    person: ({name}): Maybe<string> => maybe(name)
  })
});

const isOpponentsMove = (kind: GameKind, turn: Side): boolean => unions.caseOf(kind, {
  local: (): boolean => false,
  online: ({side}): boolean => side !== turn
});

const bottomSide = (kind: GameKind): BottomSide => unions.caseOf(kind, {
  local: (): BottomSide => 'neither',
  online: ({side}): BottomSide => side
});

const isPlayedHere = (kind: GameKind): boolean => unions.caseOf(kind, {
  local: (): boolean => true,
  online: (): boolean => false
});

const isAgainstPerson = (kind: GameKind): boolean => unions.someCaseOf(kind, {
  online: ({opponent}): boolean => opponent.type === 'person'
}).orElse(false);

const mayMove = (kind: GameKind, reading: Reading, hasCaughtUp: boolean): boolean =>
  unions.caseOf(kind, {
    local: (): boolean => not(reading.hasEnded()),
    online: ({side}): boolean => hasCaughtUp && reading.isToMove(side)
  });

export const gameKind = {
  of, online, personAcross, bottomSide, isPlayedHere, isAgainstPerson, isOpponentsMove, mayMove
};
