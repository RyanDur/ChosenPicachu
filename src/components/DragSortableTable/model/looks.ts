import {CSSProperties} from 'react';
import {has, maybe, Maybe, not} from '@ryandur/sand';
import {shares} from './shares';
import {CellMotion} from './traces';
import {Drift} from './travel';

const motions = [
  'paper-in-motion', 'carried', 'settling', 'shoved-start', 'shoved-end', 'shoved-up', 'shoved-down'
] as const;

type MotionState = typeof motions[number];

const pixels = (length: number): `${number}px` => `${length}px`;

const pixelsAlong = (place: Maybe<Drift>, axis: keyof Drift): Maybe<`${number}px`> =>
  place.map(at => pixels(at[axis]));

const placement = ({carriedAt, settlingFrom, shoved}: CellMotion): CSSProperties => {
  const settling = maybe(settlingFrom);
  return {
    '--seat-x': pixelsAlong(carriedAt.map(at => at.seat), 'x').orElse(undefined),
    '--seat-y': pixelsAlong(carriedAt.map(at => at.seat), 'y').orElse(undefined),
    '--drift-x': pixelsAlong(carriedAt.map(at => at.drift), 'x').orElse(undefined),
    '--drift-y': pixelsAlong(carriedAt.map(at => at.drift), 'y').orElse(undefined),
    '--settle-x': pixelsAlong(settling.map(from => from.seat), 'x').orElse(undefined),
    '--settle-y': pixelsAlong(settling.map(from => from.seat), 'y').orElse(undefined),
    '--settle-drift-x': pixelsAlong(settling.map(from => from.drift), 'x').orElse(undefined),
    '--settle-drift-y': pixelsAlong(settling.map(from => from.drift), 'y').orElse(undefined),
    '--shoved-by': maybe(shoved).map(({by}) => pixels(by)).orElse(undefined)
  };
};

const share = (width: Maybe<number>): CSSProperties =>
  ({'--share': width.map(shares.width).orElse(undefined)});

const headerNeeds = (movable: boolean, width: Maybe<number>): readonly (string | false)[] => [
  'ruled-heading',
  'focus-ringed',
  movable && 'grabbable',
  not(width.isNothing) && 'shared'
];

const motionStates = ({carriedAt, settlingFrom, shoved}: CellMotion): readonly (MotionState | false)[] => {
  const isCarried = not(carriedAt.isNothing);
  return [
    (isCarried || has(settlingFrom) || has(shoved)) && 'paper-in-motion',
    isCarried && 'carried',
    has(settlingFrom) && 'settling',
    has(shoved) && `shoved-${shoved.toward}`
  ];
};

export const looks = {
  motions,
  placement,
  share,
  headerNeeds,
  motionStates
};
