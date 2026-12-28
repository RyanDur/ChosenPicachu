import type {Paints} from './pagePaints';

export const paintsAtOnce: Paints = {
  requestAnimationFrame: paint => {
    paint(0);
    return 0;
  },
  cancelAnimationFrame: () => undefined
};
