import {FC} from 'react';
import {tradesFacts} from '../../../tradesFacts';
import {useTradesFacts} from './tradesSource';

export const TradesHeldCount: FC = () => <p className="paragraph bold">{tradesFacts.said(useTradesFacts())}</p>;
