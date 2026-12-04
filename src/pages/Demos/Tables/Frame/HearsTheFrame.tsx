import {FC, PropsWithChildren, useReducer} from 'react';
import {frameHeard} from './frame-heard';
import {FramedTableTold} from './framed-table-told';

export const HearsTheFrame: FC<PropsWithChildren> = ({children}) => {
  const [heard, dispatch] = useReducer(frameHeard.reduce, frameHeard.initial);
  return <FramedTableTold value={{heard, dispatch}}>{children}</FramedTableTold>;
};
