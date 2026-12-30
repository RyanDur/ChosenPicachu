import {not} from '@ryandur/sand';
import {MarketStore} from '@components/market';
import {rowsFacts, rowsFactsMessage} from '../../tableFacts';

const sharedWithThePage = (framed: Window, market: MarketStore): void => {
  market.subscribe(previous => {
    if (not(rowsFacts.alike(rowsFacts.of(previous), rowsFacts.of(market.state)))) {
      framed.parent.postMessage(rowsFactsMessage.telling(rowsFacts.of(market.state)), framed.origin);
    }
  });
};

export const framedRows = {sharedWithThePage};
