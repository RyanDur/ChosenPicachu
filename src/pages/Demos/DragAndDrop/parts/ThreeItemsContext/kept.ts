import {createContext, Dispatch} from 'react';
import {Happened, ThreeItems, threeItems} from '../three-items';

type Kept = {
  items: ThreeItems;
  dispatch: Dispatch<Happened>;
};

export const Kept = createContext<Kept>({items: threeItems.untouched, dispatch: () => undefined});
