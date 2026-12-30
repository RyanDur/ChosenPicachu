import {FC, PropsWithChildren, useReducer} from 'react';
import {frameFacts} from './frameFacts';
import {FrameFactsContext} from './frameFactsContext';

export const FrameFactsProvider: FC<PropsWithChildren> = ({children}) => {
  const [facts, dispatch] = useReducer(frameFacts.reduce, frameFacts.initial);
  return <FrameFactsContext value={{facts, dispatch}}>{children}</FrameFactsContext>;
};
