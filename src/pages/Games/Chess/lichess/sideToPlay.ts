import type {Page} from '@page';
import {Side} from '../model';

export type ColorAsked = Side | 'either';

type Randomness = Pick<Page['crypto'], 'getRandomValues'>;

const drawn = (crypto: Randomness): Side =>
  crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 0 ? 'white' : 'black';

// Lichess's answer to a new game never says which side it gave, so it is asked for one side or the other
const from = (color: ColorAsked, crypto: Randomness): Side => color === 'either' ? drawn(crypto) : color;

export const sideToPlay = {from};
