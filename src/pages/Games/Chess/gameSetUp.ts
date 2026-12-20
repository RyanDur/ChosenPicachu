import {not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {GameKind} from './kept';
import {Ending, endings, pieces, Players, Reading, Side, Voice} from './model';
import {turnedBoard} from './turnedBoard';

type Seated = {readonly side: Side; readonly name: string; readonly color?: Side};

const title = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'White against Black',
  computer: (): string => 'You against the computer'
});

const tagsBesideTheClock = (kind: GameKind): readonly string[] => unions.caseOf(kind, 'type', {
  local: ({type}): readonly string[] => [type],
  computer: ({level, side}): readonly string[] => [`computer, level ${level}`, side]
});

const toMove = (kind: GameKind, turn: Side): string => unions.caseOf(kind, 'type', {
  local: (): string => `${pieces.sideNamed(turn)} to move`,
  computer: ({side}): string => side === turn ? 'Your move' : 'Computer to move'
});

const isComputersMove = (kind: GameKind, turn: Side): boolean => unions.caseOf(kind, 'type', {
  local: (): boolean => false,
  computer: ({side}): boolean => side !== turn
});

const clockNamed = (kind: GameKind, side: Side): string => unions.caseOf(kind, 'type', {
  local: (): string => `${pieces.sideNamed(side)}’s clock`,
  computer: ({side: player}): string => side === player ? 'Your clock' : 'Computer’s clock'
});

const removalAsked = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'Remove this game? It cannot be brought back.',
  computer: (): string => 'Remove this game from this browser? It stays open on Lichess.'
});

const isPlayedHere = (kind: GameKind): boolean => unions.caseOf(kind, 'type', {
  local: (): boolean => true,
  computer: (): boolean => false
});

const mayMove = (kind: GameKind, reading: Reading, hasCaughtUp: boolean): boolean =>
  unions.caseOf(kind, 'type', {
    local: (): boolean => not(reading.hasEnded()),
    computer: ({side}): boolean => hasCaughtUp && reading.isToMove(side)
  });

const gameNamed = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'A game of chess for two players at this screen',
  computer: (): string => 'A game of chess against the computer'
});

const boardTurned = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => '',
  computer: ({side}): string => turnedBoard.withAtTheBottom(side)
});

const namesAround = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => '',
  computer: (): string => 'names-around-the-board'
});

const seats = (kind: GameKind, player: string): readonly Seated[] => unions.caseOf(kind, 'type', {
  local: (): readonly Seated[] => [{side: 'white', name: 'White'}, {side: 'black', name: 'Black'}],
  computer: ({side}): readonly Seated[] => {
    const computers = pieces.otherSide(side);
    return [{side: computers, name: 'Computer', color: computers}, {side, name: player, color: side}];
  }
});

const youAndTheComputer = (player: Side): Players => ({
  named: side => side === player ? 'You' : 'The computer',
  namedWithin: side => side === player ? 'you' : 'the computer',
  wins: side => side === player ? 'You win' : 'The computer wins'
});

const turnAgainstTheComputer = (side: Side, reading: Reading): string =>
  `${reading.isCheck() ? 'Check. ' : ''}${reading.isToMove(side) ? 'Your move' : 'Computer to move'}.`;

const said = (kind: GameKind, reading: Reading): string => unions.someCaseOf(kind, 'type', {
  computer: ({side}): string => reading.endingSaidOf(youAndTheComputer(side))
    .orElse(`${turnAgainstTheComputer(side, reading)} You play ${side}.`)
}).orElse(reading.said());

const endingSaid = (kind: GameKind, ending: Ending): string => unions.someCaseOf(kind, 'type', {
  computer: ({side}): string => endings.saidOf(ending, youAndTheComputer(side))
}).orElse(endings.said(ending));

const againstTheComputer = (player: Side, reading: Reading): Voice => ({
  mover: ({side, kind}) => `${youAndTheComputer(player).named(side)}, ${kind}`,
  castler: side => side === player ? 'You castle' : 'The computer castles',
  standing: reading.endingSaidOf(youAndTheComputer(player)).orElse(turnAgainstTheComputer(player, reading))
});

const heard = (kind: GameKind, reading: Reading): string => unions.someCaseOf(kind, 'type', {
  computer: ({side}): string => reading.heardIn(againstTheComputer(side, reading))
}).orElse(reading.heard());

export const gameSetUp = {
  title, tagsBesideTheClock, toMove, isComputersMove, clockNamed, removalAsked, isPlayedHere, mayMove, gameNamed,
  boardTurned, namesAround, seats, said, endingSaid, heard
};
