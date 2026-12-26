import {historyTraversedMessage} from '../../historyTraversedMessage';
import {framesPage} from './framesPage';

// a menu lives as long as the frame's window, so the frame listens for its whole life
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
