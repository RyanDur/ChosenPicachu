import {FC, PropsWithChildren, useReducer} from 'react';
import {frameFacts} from './frameFacts';
import {FrameFactsContext} from './frameFactsContext';

export const FrameFactsProvider: FC<PropsWithChildren> = ({children}) => {
  const [state, dispatch] = useReducer(frameFacts.reduce, frameFacts.initial);
  return <FrameFactsContext value={{state, dispatch}}>{children}</FrameFactsContext>;
};
