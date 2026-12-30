import {FC} from 'react';
import {tradesReport} from '../../../tradesReport';
import {useTradesReport} from './tradesSource';

export const TradesHeldCount: FC = () => <p className="paragraph bold">{tradesReport.said(useTradesReport())}</p>;
