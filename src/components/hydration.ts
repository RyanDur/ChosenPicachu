import {createContext} from 'react';
import {actions, reducers} from './store';

type HydrationTaken = {readonly type: 'taken'};

const change = actions.creatorsOf<HydrationTaken>();

export const hydration = {
  Taken: createContext(true),
  taken: change('taken'),
  reduce: reducers.from<boolean, HydrationTaken>({taken: (): boolean => true})
};
