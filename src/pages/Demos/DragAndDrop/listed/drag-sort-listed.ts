import {PartsGroup} from '../../parts-listed';
import {dragSortBook} from '../drag-sort-book';

const {name, says, minutes, address} = dragSortBook.listItemThatDrags;

export const dragSortListed: readonly PartsGroup[] = [
  {label: 'What the browser already does', entries: [{to: address, name, minutes, says}]}
];
