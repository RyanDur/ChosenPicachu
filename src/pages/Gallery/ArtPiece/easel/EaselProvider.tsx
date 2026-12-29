import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {Art, museumReply} from '@pages/Gallery/museums';
import {EaselContext} from './easelContext';

export const EaselProvider: FC<PropsWithChildren> = ({children}) => {
  const [easel, dispatch] = useReducer(museumReply.reduce<Art>, museumReply.initial);
  return <EaselContext.Provider value={useMemo(() => ({easel, dispatch}), [easel])}>
    {children}
  </EaselContext.Provider>;
};
