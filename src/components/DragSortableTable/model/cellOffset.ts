import {Drift, travel} from './travel';

export type CellOffset = {
  readonly seat: Drift;
  readonly drift: Drift;
};

const withoutDrift = (seat: Drift): CellOffset => ({seat, drift: travel.still});

export const cellOffset = {withoutDrift};
