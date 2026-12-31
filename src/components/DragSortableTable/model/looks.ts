import {CSSProperties} from 'react';
import {has, maybe, Maybe, not} from '@ryandur/sand';
import {CellOffset} from './cellOffset';
import {ColumnShove, RowShove} from './traces';
import {Drift} from './travel';

const motions = [
  'paper-in-motion', 'carried', 'settling', 'shoved-start', 'shoved-end', 'shoved-up', 'shoved-down'
] as const;

type Motion = typeof motions[number];

const pixels = (length: number): `${number}px` => `${length}px`;

const pixelsAlong = (place: Maybe<Drift>, axis: keyof Drift): Maybe<`${number}px`> =>
  place.map(at => pixels(at[axis]));

const shoveDistance = (shove?: ColumnShove | RowShove): Maybe<`${number}px`> =>
  maybe(shove).map(({by}) => pixels(by));

const shoved = (shove?: ColumnShove | RowShove): Motion | false =>
  has(shove) && `shoved-${shove.toward}`;

type Placement = {seat: Maybe<Drift>; drift: Maybe<Drift>; settlingFrom?: CellOffset; shove?: ColumnShove | RowShove};

const placement = ({seat, drift, settlingFrom, shove}: Placement): CSSProperties => {
  const offset = maybe(settlingFrom);
  return {
    '--seat-x': pixelsAlong(seat, 'x').orElse(undefined),
    '--seat-y': pixelsAlong(seat, 'y').orElse(undefined),
    '--drift-x': pixelsAlong(drift, 'x').orElse(undefined),
    '--drift-y': pixelsAlong(drift, 'y').orElse(undefined),
    '--settle-x': pixelsAlong(offset.map(from => from.seat), 'x').orElse(undefined),
    '--settle-y': pixelsAlong(offset.map(from => from.seat), 'y').orElse(undefined),
    '--settle-drift-x': pixelsAlong(offset.map(from => from.drift), 'x').orElse(undefined),
    '--settle-drift-y': pixelsAlong(offset.map(from => from.drift), 'y').orElse(undefined),
    '--shoved-by': shoveDistance(shove).orElse(undefined)
  };
};

const headerNeeds = (movable: boolean, width: Maybe<number>): readonly (string | false)[] => [
  'ruled-heading',
  'focus-ringed',
  movable && 'grabbable',
  not(width.isNothing) && 'shared'
];

const motionStates = (
  carried: boolean,
  settlingFrom?: CellOffset,
  shove?: ColumnShove | RowShove
): readonly (Motion | false)[] => [
  (carried || has(settlingFrom) || has(shove)) && 'paper-in-motion',
  carried && 'carried',
  has(settlingFrom) && 'settling',
  shoved(shove)
];

export const looks = {
  motions,
  placement,
  headerNeeds,
  motionStates
};
