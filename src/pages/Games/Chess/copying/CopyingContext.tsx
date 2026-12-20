import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {copyings} from './copyings';
import {TheCopying} from './theCopying';

export const CopyingContext: FC<PropsWithChildren> = ({children}) => {
  const [copying, dispatch] = useReducer(copyings.reduce, copyings.initial);
  const value = useMemo(() => ({copying, dispatch}), [copying]);
  return <TheCopying.Provider value={value}>{children}</TheCopying.Provider>;
};
