import {Game} from './model';

export const movesCounted = {
  said: ({length}: Game['moves']): string => `${length} ${length === 1 ? 'move' : 'moves'}`
};
