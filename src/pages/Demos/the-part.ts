import {createContext} from 'react';
import type {Beside, Onward} from './PartFoot';

export type Part = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: Beside;
  readonly next: Onward;
};

export const ThePart = createContext<Part | undefined>(undefined);
