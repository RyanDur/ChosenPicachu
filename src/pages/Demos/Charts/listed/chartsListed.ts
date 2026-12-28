import {PartsGroup} from '../../partsListed';
import {chartsBook} from '../chartsBook';

export const chartsListed: readonly PartsGroup[] = [
  {
    entries: chartsBook.all.map(part =>
      ({to: chartsBook.address(part), name: chartsBook.names[part], ...chartsBook.told[part], languages: []}))
  }
];
