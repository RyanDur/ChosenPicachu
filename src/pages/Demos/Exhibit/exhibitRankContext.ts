import {createContext} from 'react';

export type ExhibitRank = 2 | 3;

export const ExhibitRankContext = createContext<ExhibitRank>(2);
