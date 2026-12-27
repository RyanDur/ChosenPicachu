import {createContext, Dispatch} from 'react';
import {actions, reducers} from '@components/store';

const unnamed = 'this page';

type PageNamed = {readonly type: 'named'; readonly name: string};

const change = actions.creatorsOf<PageNamed>();

export const pageNaming = {
  unnamed,
  named: change('named'),
  reduce: reducers.from<string, PageNamed>({named: (_, {name}): string => name}),
  Name: createContext(unnamed),
  Namer: createContext<Dispatch<PageNamed>>(() => undefined)
};
