import {Line, lines} from '@components/samples';
import {Place} from '../../shapes';
import {printedNumber} from '../drawings';

const plain = (written: readonly string[]): Line[] => written.map(lines.plain);

const styleAttribute = (indent: string, {x, foot, width, height}: Place): string[] => [
  `${indent}style="`,
  `${indent}  --shape-x: ${printedNumber.tenths(x)}px;`,
  `${indent}  --shape-foot: ${printedNumber.tenths(foot)}px;`,
  `${indent}  --shape-width: ${printedNumber.tenths(width)};`,
  `${indent}  --shape-height: ${printedNumber.tenths(height)};"/>`
];

export const listingLines = {plain, styleAttribute};
