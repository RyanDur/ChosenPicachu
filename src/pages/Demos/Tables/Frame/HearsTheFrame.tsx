import {FC, PropsWithChildren, useReducer} from 'react';
import {TableTold, tableTold} from '../table-told';
import {FramedTableTold} from './framed-table-told';

const latest = (_: TableTold, heard: TableTold): TableTold => heard;

export const HearsTheFrame: FC<PropsWithChildren> = ({children}) => {
  const [told, heard] = useReducer(latest, tableTold.unheard);
  return <FramedTableTold value={{told, heard}}>{children}</FramedTableTold>;
};
