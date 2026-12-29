import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {AllArt, museumReply} from '@components/museums';
import {WallContext} from './wallContext';

export const WallProvider: FC<PropsWithChildren> = ({children}) => {
  const [wall, dispatch] = useReducer(museumReply.reduce<AllArt>, museumReply.initial);
  return <WallContext.Provider value={useMemo(() => ({wall, dispatch}), [wall])}>
    {children}
  </WallContext.Provider>;
};
