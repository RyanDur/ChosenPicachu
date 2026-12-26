import {ActionDispatch, createContext} from 'react';
import {PageSends, PageSendsChange, pageSends} from './pageSends';

type ThePageSends = {
  readonly sends: PageSends;
  readonly dispatch: ActionDispatch<[PageSendsChange]>;
};

export const ThePageSends = createContext<ThePageSends>({sends: pageSends.initial, dispatch: () => undefined});
