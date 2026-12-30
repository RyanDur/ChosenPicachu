import {FC} from 'react';
import {tradesHeld} from '../../../tradesHeld';
import {useTradesHeld} from './tradesSource';

export const TradesHeldCount: FC = () => <p className="paragraph bold">{tradesHeld.said(useTradesHeld())}</p>;
