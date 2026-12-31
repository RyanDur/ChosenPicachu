import {has, maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {endings, Players} from '@components/chess';
import {Ending} from '@components/chess/rules';
import {Reading, Voice} from '@components/chess/game';
import {pieces, Side} from '@components/chess/pieces';
import {Opponent, Pairing} from '@components/lichess';
import {GameKind} from './gameKind';

type NamedSeat = {readonly side: Side; readonly name: string; readonly color?: Side};

type OpponentNames = {
  readonly seatName: string;
  readonly named: string;
  readonly namedWithin: string;
  readonly against: string;
};

type Seat = Pick<Pairing, 'opponent' | 'side'>;

const namesOf = (opponent: Opponent): OpponentNames => unions.caseOf(opponent, {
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

const opponentTag = (opponent: Opponent): string => unions.caseOf(opponent, {
  computer: ({level}): string => `computer, level ${level}`,
  person: (): string => 'online'
});

const title = (kind: GameKind): string => unions.caseOf(kind, {
  local: (): string => 'White against Black',
  online: ({opponent}): string => `You against ${namesOf(opponent).against}`
});

const tagsBesideClock = (kind: GameKind): readonly string[] => unions.caseOf(kind, {
  local: ({type}): readonly string[] => [type],
  online: ({opponent, side}): readonly string[] => [opponentTag(opponent), side]
});

const turnOnline = ({opponent, side}: Seat, turn: Side): string =>
  side === turn ? 'Your move' : `${namesOf(opponent).seatName} to move`;

const toMove = (kind: GameKind, turn: Side): string => unions.caseOf(kind, {
  local: (): string => `${pieces.sideNamed(turn)} to move`,
  online: (seat): string => turnOnline(seat, turn)
});

const opponentNamed = (kind: GameKind): string => unions.someCaseOf(kind, {
  online: ({opponent}): string => namesOf(opponent).named
}).orElse('');

const clockNamed = (kind: GameKind, side: Side): string => unions.caseOf(kind, {
  local: (): string => `${pieces.sideNamed(side)}’s clock`,
  online: ({opponent, side: player}): string => side === player ? 'Your clock' : `${namesOf(opponent).seatName}’s clock`
});

const removalAsked = (kind: GameKind): string => unions.caseOf(kind, {
  local: (): string => 'Remove this game? It cannot be brought back.',
  online: (): string => 'Remove this game from this browser? It stays open on Lichess.'
});

const regionName = (kind: GameKind): string => unions.caseOf(kind, {
  local: (): string => 'A game of chess for two players at this screen',
  online: ({opponent}): string => `A game of chess against ${namesOf(opponent).against}`
});

const seats = (kind: GameKind, player: string): readonly NamedSeat[] => unions.caseOf(kind, {
  local: (): readonly NamedSeat[] => [{side: 'white', name: 'White'}, {side: 'black', name: 'Black'}],
  online: ({opponent, side}): readonly NamedSeat[] => {
    const theirs = pieces.otherSide(side);
    return [{side: theirs, name: namesOf(opponent).seatName, color: theirs}, {side, name: player, color: side}];
  }
});

const playersIn = ({opponent, side: player}: Seat): Players => {
  const {named, namedWithin} = namesOf(opponent);
  return {
    named: side => side === player ? 'You' : named,
    namedWithin: side => side === player ? 'you' : namedWithin,
    wins: side => side === player ? 'You win' : `${named} wins`,
    drawAgreed: 'Draw agreed.'
  };
};

const standingWithDraw = (drawSaid: string, standing: string): string =>
  has(drawSaid) ? `${drawSaid} ${standing}` : standing;

const standingOnline = (seat: Seat, reading: Reading, drawSaid: string): string => {
  const turn = reading.isToMove(seat.side) ? seat.side : pieces.otherSide(seat.side);
  return standingWithDraw(drawSaid, `${reading.isCheck() ? 'Check. ' : ''}${turnOnline(seat, turn)}.`);
};

const said = (kind: GameKind, reading: Reading, drawSaid: string): string => unions.someCaseOf(kind, {
  online: (seat): string => reading.endingSaidOf(playersIn(seat))
    .orElse(`${standingOnline(seat, reading, drawSaid)} You play ${seat.side}.`)
}).orElse(reading.said());

const endingSaid = (kind: GameKind, ending: Ending): string => unions.someCaseOf(kind, {
  online: (seat): string => endings.saidOf(ending, playersIn(seat))
}).orElse(endings.said(ending));

const voiceOnline = (seat: Seat, reading: Reading, drawSaid: string): Voice => {
  const players = playersIn(seat);
  return {
    mover: ({side, kind}) => `${players.named(side)}, ${kind}`,
    castler: side => side === seat.side ? 'You castle' : `${players.named(side)} castles`,
    standing: reading.endingSaidOf(players).orElse(standingOnline(seat, reading, drawSaid))
  };
};

const heard = (kind: GameKind, reading: Reading, drawSaid: string): string => unions.someCaseOf(kind, {
  online: (seat): string => reading.heardIn(voiceOnline(seat, reading, drawSaid))
}).orElse(reading.heard());

export const gameWords = {
  title, tagsBesideClock, toMove, clockNamed, removalAsked, regionName, seats, opponentNamed, said, endingSaid, heard
};
