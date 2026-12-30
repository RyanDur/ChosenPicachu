import {createContext} from 'react';
import {TradesReport, tradesReport} from '../../../../tradesReport';

export const TradesReportContext = createContext<TradesReport>(tradesReport.noneYet);
