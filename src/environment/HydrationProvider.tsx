import {FC, PropsWithChildren, startTransition, useEffect, useReducer} from 'react';
import {hydration, HydrationContext} from '@components';

// React's first draw over a page drawn at build time must match the document, and the draw that follows
// hydration may not yield
export const HydrationProvider: FC<PropsWithChildren> = ({children}) => {
  const [taken, dispatch] = useReducer(hydration.reduce, false);
  useEffect(() => startTransition(() => dispatch(hydration.tookOver())), []);
  return <HydrationContext.Provider value={taken}>{children}</HydrationContext.Provider>;
};
