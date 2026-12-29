import {FC, PropsWithChildren, useReducer} from 'react';
import {PageNameContext} from './pageNameContext';
import {PageNameDispatchContext} from './pageNameDispatchContext';
import {pageNaming} from './pageNaming';

export const PageNameProvider: FC<PropsWithChildren> = ({children}) => {
  const [name, dispatch] = useReducer(pageNaming.reduce, pageNaming.unnamed);
  return <PageNameDispatchContext.Provider value={dispatch}>
    <PageNameContext.Provider value={name}>{children}</PageNameContext.Provider>
  </PageNameDispatchContext.Provider>;
};
