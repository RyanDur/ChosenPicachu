import {createContext} from 'react';
import {SideWedge} from './pie-shapes';

export type ShapedPie = {
  cut: readonly SideWedge[];
};

export const ShapedPie = createContext<ShapedPie>({cut: []});
