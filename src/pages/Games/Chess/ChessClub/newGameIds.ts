import {ids} from '@components';
import {actions, reducers} from '@components/store';

type NewGameIdState = {readonly visit: string; readonly newGameId: string};

type VisitStarted = {readonly type: 'visitStarted'; readonly visit: string; readonly newGameId: string};

const change = actions.creatorsOf<VisitStarted>();

const visitStarted = (visit: string): VisitStarted => change('visitStarted')({visit, newGameId: ids.fresh()});

const atFirst = (visit: string): NewGameIdState => ({visit, newGameId: ids.fresh()});

const reduce = reducers.from<NewGameIdState, VisitStarted>({
  visitStarted: (_, {visit, newGameId}): NewGameIdState => ({visit, newGameId})
});

export const newGameIds = {atFirst, visitStarted, reduce};
