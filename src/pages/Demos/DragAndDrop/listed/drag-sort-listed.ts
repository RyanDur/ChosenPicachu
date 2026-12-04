import {PartsEntry, PartsGroup} from '../../parts-listed';
import {dragSortBook, DragSortGroup, DragSortPart} from '../drag-sort-book';

const listed = ({name, says, minutes, address}: DragSortPart): PartsEntry => ({to: address, name, minutes, says});

const groups: readonly DragSortGroup[] = [...new Set(dragSortBook.all.map(({group}) => group))];

export const dragSortListed: readonly PartsGroup[] = groups.map(label => ({
  label,
  entries: dragSortBook.all.filter(({group}) => group === label).map(listed)
}));
