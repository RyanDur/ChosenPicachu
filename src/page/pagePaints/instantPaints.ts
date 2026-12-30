import type {Paints} from './pagePaintsContext';

export const instantPaints: Paints = {
  requestAnimationFrame: paint => {
    paint(0);
    return 0;
  },
  cancelAnimationFrame: () => undefined
};
