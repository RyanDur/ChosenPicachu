import {FC, PropsWithChildren, useReducer} from 'react';
import {frameHeard} from './frameHeard';
import {FramedTableTold} from './framedTableTold';

export const FrameHeardProvider: FC<PropsWithChildren> = ({children}) => {
  const [heard, dispatch] = useReducer(frameHeard.reduce, frameHeard.initial);
  return <FramedTableTold value={{heard, dispatch}}>{children}</FramedTableTold>;
};
