import {FC, PropsWithChildren} from 'react';
import {LegendLook} from '@components/PillGlider';

export const DialGroup: FC<PropsWithChildren> = ({children}) =>
  <ul>
    <LegendLook.Provider value="caption uppercase">{children}</LegendLook.Provider>
  </ul>;
