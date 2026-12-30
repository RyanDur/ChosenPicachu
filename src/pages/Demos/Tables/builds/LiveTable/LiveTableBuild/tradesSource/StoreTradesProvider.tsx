import {FC, PropsWithChildren} from 'react';
import {useMarketRead} from '@components/market/Trading';
import {tradesReport} from '../../../../tradesReport';
import {TradesReportContext} from './tradesReportContext';

export const StoreTradesProvider: FC<PropsWithChildren> = ({children}) =>
  <TradesReportContext value={useMarketRead(tradesReport.of)}>{children}</TradesReportContext>;
