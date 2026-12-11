import {MarketStore} from '@pages/Demos/Market';
import {rowsTold} from '../../rows-told';
import {rowsToldMessage} from '../../rowsToldMessage';
import {rowsAskedMessage} from '../../rowsAskedMessage';
import {fromItsPage} from './fromItsPage';

const sharedWithThePage = (framed: Window, market: MarketStore): void => {
  const tellTheRows = (): void =>
    framed.parent.postMessage(rowsToldMessage.telling(rowsTold.of(market.state)), framed.origin);
  framed.addEventListener('message', heard => {
    if (fromItsPage(framed, heard) && rowsAskedMessage.heard(heard.data)) {
      tellTheRows();
    }
  });
  market.subscribe(previous => {
    if (!rowsTold.alike(rowsTold.of(previous), rowsTold.of(market.state))) {
      tellTheRows();
    }
  });
};

export const framedRows = {sharedWithThePage};
