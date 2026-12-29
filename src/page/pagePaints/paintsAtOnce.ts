import type {Paints} from './pagePaintsContext';

export const paintsAtOnce: Paints = {
  requestAnimationFrame: paint => {
    paint(0);
    return 0;
  },
  cancelAnimationFrame: () => undefined
};
