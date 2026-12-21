import {maybe} from '@ryandur/sand';

const whereTheNewestIs: ScrollToOptions = {top: 0, behavior: 'instant'};

const bringsIntoView = (card: Element): void => {
  maybe(card.querySelector('.chat-log')).map(log => log.scrollTo(whereTheNewestIs));
};

export const newestLine = {bringsIntoView};
