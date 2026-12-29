import {FC, PropsWithChildren, useReducer} from 'react';
import {frameHeard} from './frameHeard';
import {FrameHeardContext} from './frameHeardContext';

export const FrameHeardProvider: FC<PropsWithChildren> = ({children}) => {
  const [heard, dispatch] = useReducer(frameHeard.reduce, frameHeard.initial);
  return <FrameHeardContext value={{heard, dispatch}}>{children}</FrameHeardContext>;
};
