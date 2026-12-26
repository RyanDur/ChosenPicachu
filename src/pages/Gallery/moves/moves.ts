import {actions, reducers} from '@components/store';

export type Moves = {readonly locationKey: string; readonly count: number};

type PageVisited = {readonly type: 'visited'; readonly locationKey: string; readonly moved: boolean};

const atFirst = (locationKey: string): Moves => ({locationKey, count: 0});

const reduce = reducers.from<Moves, PageVisited>({
  visited: (seen, {locationKey, moved}): Moves => locationKey === seen.locationKey
    ? seen
    : {locationKey, count: moved ? seen.count + 1 : seen.count}
});

export const moves = {atFirst, visited: actions.creatorsOf<PageVisited>()('visited'), reduce};
