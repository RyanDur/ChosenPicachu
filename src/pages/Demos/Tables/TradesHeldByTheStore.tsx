import {FC} from 'react';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {tradesHeld} from './tradesHeld';
import {TradesHeldSaid} from './TradesHeldSaid';

export const TradesHeldByTheStore: FC = () => <TradesHeldSaid told={useMarketRead(tradesHeld.of)}/>;
