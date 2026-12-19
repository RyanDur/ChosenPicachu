import {maybe, Maybe} from '@ryandur/sand';
import {Square, squares} from './model';

const on = (board: HTMLFieldSetElement, square: Square): Maybe<HTMLButtonElement> =>
  maybe(board.elements[squares.inOrder.indexOf(square)])
    .mBind(control => maybe(control instanceof HTMLButtonElement ? control : undefined));

export const boardButtons = {on};
