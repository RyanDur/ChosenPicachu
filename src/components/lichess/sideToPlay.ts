import {Side} from '@components/chess/pieces';
import type {LichessBrowser} from './lichessBrowser';

export type ColorChoice = Side | 'either';

type Randomness = Pick<LichessBrowser['crypto'], 'getRandomValues'>;

const drawn = (crypto: Randomness): Side =>
  crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0 ? 'white' : 'black';

const sides: Record<ColorChoice, (crypto: Randomness) => Side> = {
  white: () => 'white',
  black: () => 'black',
  either: drawn
};

// Lichess's answer to a new game never says which side it gave, so it is asked for one side or the other
const from = (color: ColorChoice, crypto: Randomness): Side => sides[color](crypto);

export const sideToPlay = {from};
