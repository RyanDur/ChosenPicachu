import {FC} from 'react';
import {tradesHeld} from '../../../tradesHeld';
import {useTradesHeld} from './useTradesHeld';

export const TradesHeldCount: FC = () => <p className="paragraph bold">{tradesHeld.said(useTradesHeld())}</p>;
