import {maybe, Maybe} from '@ryandur/sand';
import {Move} from '../move';
import {Piece, pieces, Placement} from '../pieces';
import {arbiter, check, placement} from '../rules';

export type Threat = 'check' | 'checkmate';

const after = (placed: Placement, {side}: Piece, move: Move): Maybe<Threat> =>
  maybe({placed: placement.moved(placed, move), moves: [move], turn: pieces.otherSide(side)},
    answering => check.isOn(answering.placed, answering.turn))
    .map((answering): Threat => arbiter.hasMove(answering) ? 'check' : 'checkmate');

const said = (threat: Maybe<Threat>): string => threat.map(given => `, ${given}`).orElse('');

export const threats = {after, said};
