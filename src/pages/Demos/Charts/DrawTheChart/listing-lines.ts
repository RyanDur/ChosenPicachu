import {Line, lines} from '../../Recipe';

const plain = (written: readonly string[]): Line[] => written.map(lines.plain);

export const listingLines = {plain};
