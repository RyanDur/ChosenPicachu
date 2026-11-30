import {Line, lines} from '../../Recipe';

export const shown = (written: readonly string[]): Line[] => written.map(lines.plain);
