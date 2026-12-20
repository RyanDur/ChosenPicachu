import {maybe} from '@ryandur/sand';

// the log is drawn from the bottom up, so its newest line is where its scrolling starts
const bringsIntoView = (card: Element): void => {
  maybe(card.querySelector('.chat-log')).map(log => log.scrollTo({top: 0, behavior: 'instant'}));
};

export const newestLine = {bringsIntoView};
