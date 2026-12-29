import {createContext} from 'react';
import type {NeighborOrEnd, PossibleNeighbor} from './neighbors';

export type CurrentPart = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: PossibleNeighbor;
  readonly next: NeighborOrEnd;
};

export const CurrentPartContext = createContext<CurrentPart | undefined>(undefined);
