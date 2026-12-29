import {historyTraversedMessage} from '../../historyTraversedMessage';
import {framesPage} from './framesPage';

const sharedWithThePage = (framed: Window, table: HTMLTableElement): void => {
  framed.addEventListener('message', heard => {
    if (framesPage.sent(framed, heard) && historyTraversedMessage.heard(heard.data)) {
      [...table.querySelectorAll('[data-sort-menu]:popover-open')]
        .filter(menu => menu instanceof HTMLElement)
        .forEach(menu => menu.hidePopover());
    }
  });
};

export const framedMenus = {sharedWithThePage};
