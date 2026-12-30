import {ids} from '@components';
import {actions, reducers} from '@components/store';

type Sitting = {readonly visit: string; readonly newGameId: string};

type SatDown = {readonly type: 'satDown'; readonly visit: string; readonly newGameId: string};

const change = actions.creatorsOf<SatDown>();

const satDown = (visit: string): SatDown => change('satDown')({visit, newGameId: ids.fresh()});

const atFirst = (visit: string): Sitting => ({visit, newGameId: ids.fresh()});

const reduce = reducers.from<Sitting, SatDown>({
  satDown: (_, {visit, newGameId}): Sitting => ({visit, newGameId})
});

export const newGameIds = {atFirst, satDown, reduce};
