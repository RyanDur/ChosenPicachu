import {FC} from 'react';
import {tradesHeld} from './tradesHeld';
import {useTradesHeld} from './useTradesHeld';

export const TradesHeldSaid: FC = () => <p className="paragraph bold">{tradesHeld.said(useTradesHeld())}</p>;
