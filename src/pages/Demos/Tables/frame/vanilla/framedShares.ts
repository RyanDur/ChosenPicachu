import {tableEvents} from './tableBehavior';
import {chosenShares} from '../../chosenShares';
import {columnShares} from '../../columnShares';
import {columnsResizedMessage} from '../../columnsResizedMessage';
import {sharesForgottenMessage} from '../../sharesForgottenMessage';
import {framesPage} from './framesPage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement): void => {
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard)) {
      columnShares.givenFrom(chosenShares.heard(heard.data)).map(given => tableEvents.tell(table, 'shares-given', given));
      if (sharesForgottenMessage.heard(heard.data)) {
        tableEvents.tell(table, 'shares-forgotten', null);
      }
    }
  });
  table.addEventListener('column-resized', ({detail: {shares}}) =>
    framed.parent.postMessage(columnsResizedMessage.telling(columnShares.writtenFrom(shares)), framed.origin));
};

export const framedShares = {sharedWithThePage};
