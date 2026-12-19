import {Kind} from './pieces';
import {Placement} from './placement';
import {squares} from './squares';

const tooWeakAlone: readonly Kind[] = ['king', 'knight', 'bishop'];

const onOneShade = (placed: Placement): boolean =>
  new Set([...placed].filter(([, {kind}]) => kind === 'bishop').map(([square]) => squares.shadeOf(square))).size === 1;

const onlyBishopsOnOneShade = (placed: Placement): boolean =>
  [...placed.values()].every(({kind}) => kind === 'king' || kind === 'bishop') && onOneShade(placed);

const isTooLittle = (placed: Placement): boolean =>
  [...placed.values()].every(({kind}) => tooWeakAlone.includes(kind))
    && (placed.size <= 3 || onlyBishopsOnOneShade(placed));

export const material = {isTooLittle};
