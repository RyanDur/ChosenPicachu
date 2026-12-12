import {PartsGroup} from '../../parts-listed';
import {chartsBook} from '../charts-book';

export const chartsListed: readonly PartsGroup[] = [
  {
    entries: chartsBook.all.map(part =>
      ({to: chartsBook.address(part), name: chartsBook.names[part], ...chartsBook.told[part], languages: []}))
  }
];
