import {createContext} from 'react';
import {SideWedge} from './pieShapes';

export type ShapedPie = {
  cut: readonly SideWedge[];
};

export const ShapedPie = createContext<ShapedPie>({cut: []});
