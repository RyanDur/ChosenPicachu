import {FC} from 'react';
import {rowsTold} from './rows-told';
import {useRowsTold} from './useRowsTold';
import {toldTermLook} from './toldTermLook';

export const RowsHanded: FC = () =>
  <><dt className={toldTermLook}>The order the read hands the table:</dt> <dd className="told-value">{
    rowsTold.handedWorded(useRowsTold())}</dd></>;
