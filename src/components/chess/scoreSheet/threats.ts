import {Maybe} from '@ryandur/sand';
import {Move} from '../move';
import {Piece, pieces, Board} from '../pieces';
import {arbiter, placement, Standing} from '../rules';

export type Threat = 'check' | 'checkmate';

const after = (placed: Board, {side}: Piece, move: Move): Maybe<Threat> => {
  const answering: Standing = {placed: placement.moved(placed, move), moves: [move], turn: pieces.otherSide(side)};
  return arbiter.attackedKing(answering).map((): Threat => arbiter.hasMove(answering) ? 'check' : 'checkmate');
};

const said = (threat: Maybe<Threat>): string => threat.map(given => `, ${given}`).orElse('');

export const threats = {after, said};
