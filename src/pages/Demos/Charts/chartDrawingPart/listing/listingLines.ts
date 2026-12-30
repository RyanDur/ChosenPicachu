import {Line, lines} from '@components/samples';
import {Place} from '../../shapes';
import {printed} from '../drawings';

const plain = (written: readonly string[]): Line[] => written.map(lines.plain);

const styleAttribute = (indent: string, {x, foot, width, height}: Place): string[] => [
  `${indent}style="`,
  `${indent}  --shape-x: ${printed.tenths(x)}px;`,
  `${indent}  --shape-foot: ${printed.tenths(foot)}px;`,
  `${indent}  --shape-width: ${printed.tenths(width)};`,
  `${indent}  --shape-height: ${printed.tenths(height)};"/>`
];

export const listingLines = {plain, styleAttribute};
