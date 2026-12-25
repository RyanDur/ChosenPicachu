import {ids} from '@components';
import {actions, reducers} from '@components/store';

export type Sitting = {readonly visit: string; readonly newGameId: string};

export type SittingChange =
  | {readonly type: 'satDown'; readonly visit: string; readonly newGameId: string}
  | {readonly type: 'stayedSeated'; readonly visit: string};

const change = actions.creatorsOf<SittingChange>();

const satDown = (visit: string): SittingChange => change('satDown')({visit, newGameId: ids.fresh()});

const atFirst = (visit: string): Sitting => ({visit, newGameId: ids.fresh()});

const reduce = reducers.from<Sitting, SittingChange>({
  satDown: (_, {visit, newGameId}): Sitting => ({visit, newGameId}),
  stayedSeated: (sitting, {visit}): Sitting => ({...sitting, visit})
});

export const sittings = {atFirst, satDown, stayedSeated: change('stayedSeated'), reduce};
