import {ListedParts} from '../../PartsLayout';
import {chartsBook} from './chartsBook';

export const chartsListed: ListedParts = [
  {
    entries: chartsBook.all.map(part =>
      ({to: chartsBook.address(part), name: chartsBook.names[part], ...chartsBook.overviews[part], languages: []}))
  }
];
