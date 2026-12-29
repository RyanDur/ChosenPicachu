import {maybe} from '@ryandur/sand';

const mostTicks = 40;

const longestStep = 500;

const steps = [1, 2, 10, 20, 50, 100, 200, longestStep];

const movesPerTick = (moves: number): number =>
  maybe(steps.find(step => Math.floor(moves / step) <= mostTicks)).orElse(longestStep);

export const tickScale = {movesPerTick};
