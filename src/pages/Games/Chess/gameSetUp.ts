import {has, maybe, Maybe, not, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {GameKind} from './kept';
import {Opponent, Opponents} from './lichess';
import {Ending, endings, pieces, Players, Reading, Side, Voice} from './model';
import {turnedBoard} from './turnedBoard';

type Seated = {readonly side: Side; readonly name: string; readonly color?: Side};

type OpponentNames = {
  readonly seatName: string;
  readonly named: string;
  readonly namedWithin: string;
  readonly against: string;
};

type Seat = Pick<Opponents, 'opponent' | 'side'>;

const namesOf = (opponent: Opponent): OpponentNames => unions.caseOf(opponent, 'type', {
  computer: (): OpponentNames => ({
    seatName: 'Computer', named: 'The computer', namedWithin: 'the computer', against: 'the computer'
  }),
  person: ({name}): OpponentNames => {
    const named = maybe(name).orElse('Your opponent');
    return {
      seatName: named, named, namedWithin: maybe(name).orElse('your opponent'),
      against: maybe(name).orElse('another player')
    };
  }
});

const opponentTag = (opponent: Opponent): string => unions.caseOf(opponent, 'type', {
  computer: ({level}): string => `computer, level ${level}`,
  person: (): string => 'online'
});

const online = ({opponent, side, clock}: Opponents): GameKind => ({type: 'online', opponent, side, clock});

const personAcross = (kind: GameKind): Maybe<string> => unions.caseOf(kind, 'type', {
  local: (): Maybe<string> => nothing(),
  online: ({opponent}): Maybe<string> => unions.caseOf(opponent, 'type', {
    computer: (): Maybe<string> => nothing(),
    person: ({name}): Maybe<string> => maybe(name)
  })
});

const title = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'White against Black',
  online: ({opponent}): string => `You against ${namesOf(opponent).against}`
});

const tagsBesideTheClock = (kind: GameKind): readonly string[] => unions.caseOf(kind, 'type', {
  local: ({type}): readonly string[] => [type],
  online: ({opponent, side}): readonly string[] => [opponentTag(opponent), side]
});

const turnOnline = ({opponent, side}: Seat, turn: Side): string =>
  side === turn ? 'Your move' : `${namesOf(opponent).seatName} to move`;

const toMove = (kind: GameKind, turn: Side): string => unions.caseOf(kind, 'type', {
  local: (): string => `${pieces.sideNamed(turn)} to move`,
  online: (seat): string => turnOnline(seat, turn)
});

const isOpponentsMove = (kind: GameKind, turn: Side): boolean => unions.caseOf(kind, 'type', {
  local: (): boolean => false,
  online: ({side}): boolean => side !== turn
});

const opponentNamed = (kind: GameKind): string => unions.someCaseOf(kind, 'type', {
  online: ({opponent}): string => namesOf(opponent).named
}).orElse('');

const clockNamed = (kind: GameKind, side: Side): string => unions.caseOf(kind, 'type', {
  local: (): string => `${pieces.sideNamed(side)}’s clock`,
  online: ({opponent, side: player}): string => side === player ? 'Your clock' : `${namesOf(opponent).seatName}’s clock`
});

const removalAsked = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'Remove this game? It cannot be brought back.',
  online: (): string => 'Remove this game from this browser? It stays open on Lichess.'
});

const isPlayedHere = (kind: GameKind): boolean => unions.caseOf(kind, 'type', {
  local: (): boolean => true,
  online: (): boolean => false
});

const isAgainstAPerson = (kind: GameKind): boolean => unions.someCaseOf(kind, 'type', {
  online: ({opponent}): boolean => opponent.type === 'person'
}).orElse(false);

const mayMove = (kind: GameKind, reading: Reading, hasCaughtUp: boolean): boolean =>
  unions.caseOf(kind, 'type', {
    local: (): boolean => not(reading.hasEnded()),
    online: ({side}): boolean => hasCaughtUp && reading.isToMove(side)
  });

const gameNamed = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => 'A game of chess for two players at this screen',
  online: ({opponent}): string => `A game of chess against ${namesOf(opponent).against}`
});

const boardTurned = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => '',
  online: ({side}): string => turnedBoard.withAtTheBottom(side)
});

const namesAround = (kind: GameKind): string => unions.caseOf(kind, 'type', {
  local: (): string => '',
  online: (): string => 'names-around-the-board'
});

const seats = (kind: GameKind, player: string): readonly Seated[] => unions.caseOf(kind, 'type', {
  local: (): readonly Seated[] => [{side: 'white', name: 'White'}, {side: 'black', name: 'Black'}],
  online: ({opponent, side}): readonly Seated[] => {
    const theirs = pieces.otherSide(side);
    return [{side: theirs, name: namesOf(opponent).seatName, color: theirs}, {side, name: player, color: side}];
  }
});

const youAndTheOpponent = ({opponent, side: player}: Seat): Players => {
  const {named, namedWithin} = namesOf(opponent);
  return {
    named: side => side === player ? 'You' : named,
    namedWithin: side => side === player ? 'you' : namedWithin,
    wins: side => side === player ? 'You win' : `${named} wins`,
    drawAgreed: 'Draw agreed.'
  };
};

const withTheDraw = (drawSaid: string, standing: string): string =>
  has(drawSaid) ? `${drawSaid} ${standing}` : standing;

const standingOnline = (seat: Seat, reading: Reading, drawSaid: string): string => {
  const turn = reading.isToMove(seat.side) ? seat.side : pieces.otherSide(seat.side);
  return withTheDraw(drawSaid, `${reading.isCheck() ? 'Check. ' : ''}${turnOnline(seat, turn)}.`);
};

const said = (kind: GameKind, reading: Reading, drawSaid: string): string => unions.someCaseOf(kind, 'type', {
  online: (seat): string => reading.endingSaidOf(youAndTheOpponent(seat))
    .orElse(`${standingOnline(seat, reading, drawSaid)} You play ${seat.side}.`)
}).orElse(reading.said());

const endingSaid = (kind: GameKind, ending: Ending): string => unions.someCaseOf(kind, 'type', {
  online: (seat): string => endings.saidOf(ending, youAndTheOpponent(seat))
}).orElse(endings.said(ending));

const voiceOnline = (seat: Seat, reading: Reading, drawSaid: string): Voice => {
  const players = youAndTheOpponent(seat);
  return {
    mover: ({side, kind}) => `${players.named(side)}, ${kind}`,
    castler: side => side === seat.side ? 'You castle' : `${players.named(side)} castles`,
    standing: reading.endingSaidOf(players).orElse(standingOnline(seat, reading, drawSaid))
  };
};

const heard = (kind: GameKind, reading: Reading, drawSaid: string): string => unions.someCaseOf(kind, 'type', {
  online: (seat): string => reading.heardIn(voiceOnline(seat, reading, drawSaid))
}).orElse(reading.heard());

export const gameSetUp = {
  online, personAcross, title, tagsBesideTheClock, toMove, isOpponentsMove, clockNamed, removalAsked, isPlayedHere,
  isAgainstAPerson, mayMove, gameNamed, boardTurned, namesAround, seats, opponentNamed, said, endingSaid, heard
};
