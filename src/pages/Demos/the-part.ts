import {createContext} from 'react';
import type {Ahead, Behind} from './PartFoot';

export type Part = {
  readonly heading: string;
  readonly headingId: string;
  readonly place: string;
  readonly previous: Behind;
  readonly next: Ahead;
};

export const ThePart = createContext<Part | undefined>(undefined);
