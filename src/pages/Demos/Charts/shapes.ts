import {CSSProperties} from 'react';

export type Place = {
  x: number;
  foot: number;
  width: number;
  height: number;
};

const placed = ({x, foot, width, height}: Place): CSSProperties => ({
  '--shape-x': `${x}px`,
  '--shape-foot': `${foot}px`,
  '--shape-width': width,
  '--shape-height': height
});

export const shapes = {placed};
