import {FC, PropsWithChildren, useReducer} from 'react';
import {pageNaming} from './pageNaming';

export const PageNameProvider: FC<PropsWithChildren> = ({children}) => {
  const [name, dispatch] = useReducer(pageNaming.reduce, pageNaming.unnamed);
  return <pageNaming.Namer.Provider value={dispatch}>
    <pageNaming.Name.Provider value={name}>{children}</pageNaming.Name.Provider>
  </pageNaming.Namer.Provider>;
};
