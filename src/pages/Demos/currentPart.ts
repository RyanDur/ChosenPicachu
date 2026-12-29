import {createContext} from 'react';
import type {NextNeighbor, PreviousNeighbor} from './PartFoot';

export type CurrentPart = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: PreviousNeighbor;
  readonly next: NextNeighbor;
};

export const CurrentPart = createContext<CurrentPart | undefined>(undefined);
