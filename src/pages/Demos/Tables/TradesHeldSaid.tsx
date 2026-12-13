import {FC} from 'react';
import {TradesHeld, tradesHeld} from './tradesHeld';

export const TradesHeldSaid: FC<{told: TradesHeld}> = ({told}) => <p className="paragraph bold">{tradesHeld.said(told)}</p>;
