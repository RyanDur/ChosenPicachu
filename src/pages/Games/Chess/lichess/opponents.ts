import {maybe, Maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Clock} from '../clock';
import {Side} from '../model';

export type Opponents = {readonly side: Side; readonly level: number; readonly clock?: Clock};

type Seat = {readonly aiLevel?: number};

// Lichess's server leaves out the computer's id and name, though its documents say every player has both
const seat = schema.object({optional: {aiLevel: schema.number}});

const seats = {white: seat, black: seat};

const sittingIn = ({white, black}: {readonly white: Seat; readonly black: Seat}): Maybe<Opponents> =>
  maybe(black.aiLevel).map((level): Opponents => ({side: 'white', level}))
    .or(() => maybe(white.aiLevel).map((level): Opponents => ({side: 'black', level})));

export const opponents = {seats, sittingIn};
