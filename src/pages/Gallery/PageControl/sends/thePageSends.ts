import {ActionDispatch, createContext} from 'react';
import {PageSend, PageSendChange, pageSends} from './pageSends';

type ThePageSends = {
  readonly last: PageSend;
  readonly dispatch: ActionDispatch<[PageSendChange]>;
};

export const ThePageSends = createContext<ThePageSends>({last: pageSends.initial, dispatch: () => undefined});
