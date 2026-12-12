import {not} from '@ryandur/sand';
import {MarketStore} from '@pages/Demos/Market';
import {rowsTold} from '../../rows-told';
import {rowsToldMessage} from '../../rowsToldMessage';

const sharedWithThePage = (framed: Window, market: MarketStore): void => {
  market.subscribe(previous => {
    if (not(rowsTold.alike(rowsTold.of(previous), rowsTold.of(market.state)))) {
      framed.parent.postMessage(rowsToldMessage.telling(rowsTold.of(market.state)), framed.origin);
    }
  });
};

export const framedRows = {sharedWithThePage};
