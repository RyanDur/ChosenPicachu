import {edgeBox} from './edgeBox';

export const plateFrame = {
  viewBox: `${edgeBox.x} ${edgeBox.y} ${edgeBox.width} ${edgeBox.height}`,
  width: edgeBox.width,
  height: edgeBox.height,
  'aria-hidden': true
} as const;
