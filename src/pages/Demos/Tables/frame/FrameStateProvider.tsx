import {FC, PropsWithChildren, useReducer} from 'react';
import {frameState} from './frameState';
import {FrameStateContext} from './frameStateContext';

export const FrameStateProvider: FC<PropsWithChildren> = ({children}) => {
  const [state, dispatch] = useReducer(frameState.reduce, frameState.initial);
  return <FrameStateContext value={{state, dispatch}}>{children}</FrameStateContext>;
};
