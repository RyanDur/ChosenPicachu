import {useContext} from 'react';
import {TradesReport} from '../../../../tradesReport';
import {TradesReportContext} from './tradesReportContext';

export const useTradesReport = (): TradesReport => useContext(TradesReportContext);
