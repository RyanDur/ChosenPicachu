import {CSSProperties} from 'react';
import {has, maybe, Maybe, not} from '@ryandur/sand';
import {CellMotion} from './traces';
import {Drift} from './travel';

const motions = [
  'paper-in-motion', 'carried', 'settling', 'shoved-start', 'shoved-end', 'shoved-up', 'shoved-down'
] as const;

type MotionState = typeof motions[number];

const pixels = (length: number): `${number}px` => `${length}px`;

const pixelsAlong = (place: Maybe<Drift>, axis: keyof Drift): `${number}px` | undefined =>
  place.map(at => pixels(at[axis])).orElse(undefined);

const placement = ({carriedAt, settlingFrom, shoved}: CellMotion): CSSProperties => {
  const settling = maybe(settlingFrom);
  return {
    '--seat-x': pixelsAlong(carriedAt.map(at => at.seat), 'x'),
    '--seat-y': pixelsAlong(carriedAt.map(at => at.seat), 'y'),
    '--drift-x': pixelsAlong(carriedAt.map(at => at.drift), 'x'),
    '--drift-y': pixelsAlong(carriedAt.map(at => at.drift), 'y'),
    '--settle-x': pixelsAlong(settling.map(from => from.seat), 'x'),
    '--settle-y': pixelsAlong(settling.map(from => from.seat), 'y'),
    '--settle-drift-x': pixelsAlong(settling.map(from => from.drift), 'x'),
    '--settle-drift-y': pixelsAlong(settling.map(from => from.drift), 'y'),
    '--shoved-by': maybe(shoved).map(({by}) => pixels(by)).orElse(undefined)
  };
};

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
  headerNeeds,
  motionStates
};
