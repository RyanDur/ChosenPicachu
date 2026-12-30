import {has, maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Clock} from '@components/chess/clock';
import {pieces, Side} from '@components/chess/pieces';
import {lichessIds} from './lichessIds';

export type Opponent =
  | {readonly type: 'computer'; readonly level: number}
  | {readonly type: 'person'; readonly name?: string};

export type Pairing = {readonly side: Side; readonly opponent: Opponent; readonly clock?: Clock};

type WrittenSeat = {readonly aiLevel?: number; readonly id?: string; readonly name?: string};

type WrittenSeats = Readonly<Record<Side, WrittenSeat>>;

// Lichess's server leaves out the id and name of the computer, and of a person without an account, though its
// documents say every player has both
const seat = schema.object({optional: {aiLevel: schema.number, id: schema.string, name: schema.string}});

const seats = {white: seat, black: seat};

const sides: readonly Side[] = ['white', 'black'];

const opponentIn = ({aiLevel, id, name}: WrittenSeat): Opponent => maybe(aiLevel)
  .map((level): Opponent => ({type: 'computer', level}))
  .orElse({type: 'person', name: has(id) ? name : undefined});

const sittingIn = (seated: WrittenSeats, player: string): Maybe<Pairing> =>
  maybe(sides.find(side => seated[side].id === lichessIds.of(player)))
    .map((side): Pairing => ({side, opponent: opponentIn(seated[pieces.otherSide(side)])}));

export const pairing = {seats, opponentIn, sittingIn};
