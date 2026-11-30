import {createContext} from 'react';
import {SideTotals} from '../tally';
import {Wedge} from './pie-shapes';

export type SideWedge = Wedge & {side: keyof SideTotals};

export type ShapedPie = {
  cut: readonly SideWedge[];
};

export const ShapedPie = createContext<ShapedPie>({cut: []});
