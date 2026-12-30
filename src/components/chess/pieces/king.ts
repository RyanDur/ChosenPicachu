import {squares} from '../squares';
import {Movement} from './movement';
import {openSquares} from './openSquares';
import {ways} from './ways';

const stepDistances = ways.all.map(way => squares.wayDistances[way]);

export const king: Movement = {
  reach: (placed, from, side) => openSquares.atDistances(placed, from, side, stepDistances),
  rule: 'A king moves one square in any direction.'
};
