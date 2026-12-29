import {createContext} from 'react';
import type {Onward, WayBack} from './PartFoot';

export type CurrentPart = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: WayBack;
  readonly next: Onward;
};

export const CurrentPart = createContext<CurrentPart | undefined>(undefined);
