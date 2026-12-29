import {drawnPage} from './drawnPage';

const rim = 4;

export const edgeBox = {
  x: -rim,
  y: -rim,
  width: drawnPage.plate.across + 2 * rim,
  height: drawnPage.plate.down + 2 * rim
};
