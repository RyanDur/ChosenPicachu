import {useReducer} from 'react';
import {NavigationType, useLocation, useNavigationType} from 'react-router';
import {maybe, nothing} from '@ryandur/sand';
import * as schema from 'schemawax';
import {actions, reducers} from '@components/store';

type Form = 'search' | 'pages';

type Moves = {readonly locationKey: string; readonly moves: number};

type PageVisited = {readonly type: 'visited'; readonly locationKey: string; readonly moved: boolean};

const visited = actions.creatorsOf<PageVisited>()('visited');

const countMoves = reducers.from<Moves, PageVisited>({
  visited: (seen, {locationKey, moved}): Moves => locationKey === seen.locationKey
    ? seen
    : {locationKey, moves: moved ? seen.moves + 1 : seen.moves}
});

const keptKeys = schema.object({optional: {search: schema.string, pages: schema.string}});

const useMoves = (): number => {
  const {key} = useLocation();
  const moved = useNavigationType() !== NavigationType.Replace;
  const [seen, dispatch] = useReducer(countMoves, {locationKey: key, moves: 0});
  if (key !== seen.locationKey) dispatch(visited({locationKey: key, moved}));
  return seen.moves;
};

export const keptForm = {
  across: (form: Form, key: string): Partial<Record<Form, string>> => ({[form]: key}),
  useKey: (form: Form): string => {
    const {state} = useLocation();
    const moves = useMoves();
    const sentFromTheForm = useNavigationType() === NavigationType.Pop ? nothing() : maybe(keptKeys.decode(state));
    return sentFromTheForm.mBind(kept => maybe(kept[form]))
      .orElse(String(moves));
  }
};
