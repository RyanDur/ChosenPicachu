import {FC} from 'react';
import {useTableTold} from './useTableTold';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {toldTermLook} from './toldTermLook';

export const ColumnsAndRowsHeld: FC = () => {
  const {arrangement} = useTableTold();
  return <><dt className={toldTermLook}>The arrangement the store holds:</dt> <dd className="told-value">{
    rowsTold.heldWorded(arrangement)(useRowsTold())}</dd></>;
};
