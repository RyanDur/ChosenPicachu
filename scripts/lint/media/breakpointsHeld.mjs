import {join} from 'node:path';
import {repository} from '../repository.mjs';
import {breakpointNames} from './breakpointNames.mjs';

const {widths, heights, heightsInLines} = breakpointNames;

export const breakpointsHeld = {
  names: [...widths, ...heights, ...heightsInLines],
  sheet: join(repository.src, 'styles', 'spacing.css')
};
