import {has, maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Clock} from '@components/chess/clock';
import {pieces, Side} from '@components/chess';
import {lichessIds} from './lichessIds';

export type Opponent =
  | {readonly type: 'computer'; readonly level: number}
  | {readonly type: 'person'; readonly name?: string};

export type Opponents = {readonly side: Side; readonly opponent: Opponent; readonly clock?: Clock};

type Seat = {readonly aiLevel?: number; readonly id?: string; readonly name?: string};

type Seats = Readonly<Record<Side, Seat>>;

// Lichess's server leaves out the id and name of the computer, and of a person without an account, though its
// documents say every player has both
const seat = schema.object({optional: {aiLevel: schema.number, id: schema.string, name: schema.string}});

const seats = {white: seat, black: seat};

const sides: readonly Side[] = ['white', 'black'];

const from = ({aiLevel, id, name}: Seat): Opponent => maybe(aiLevel)
  .map((level): Opponent => ({type: 'computer', level}))
  .orElse({type: 'person', name: has(id) ? name : undefined});

const sittingIn = (seated: Seats, player: string): Maybe<Opponents> =>
  maybe(sides.find(side => seated[side].id === lichessIds.of(player)))
    .map((side): Opponents => ({side, opponent: from(seated[pieces.otherSide(side)])}));

export const opponents = {seats, from, sittingIn};
