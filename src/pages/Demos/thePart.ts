import {createContext} from 'react';
import type {Onward, WayBack} from './PartFoot';

export type Part = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: WayBack;
  readonly next: Onward;
};

export const ThePart = createContext<Part | undefined>(undefined);
