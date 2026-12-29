import {actions, reducers} from './store';

type HydrationTaken = {readonly type: 'tookOver'};

const change = actions.creatorsOf<HydrationTaken>();

export const hydration = {
  tookOver: change('tookOver'),
  reduce: reducers.from<boolean, HydrationTaken>({tookOver: (): boolean => true})
};
