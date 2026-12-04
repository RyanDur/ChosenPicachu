import {PartsGroup} from '../../parts-listed';
import {dragSortBook} from '../drag-sort-book';

export const dragSortListed: readonly PartsGroup[] = [{
  label: 'What the browser already does',
  entries: dragSortBook.all.map(({name, says, minutes, address}) => ({to: address, name, minutes, says}))
}];
