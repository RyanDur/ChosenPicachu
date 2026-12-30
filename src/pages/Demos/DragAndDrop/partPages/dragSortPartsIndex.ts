import {PartsEntry, PartsIndex} from '../../PartsLayout';
import {dragSortBook, DragSortGroup, DragSortPart} from './dragSortBook';

const entryOf = ({name, says, address}: DragSortPart): PartsEntry => ({to: address, name, says, languages: []});

const groups: readonly DragSortGroup[] = [...new Set(dragSortBook.all.map(({group}) => group))];

export const dragSortPartsIndex: PartsIndex = groups.map(label => ({
  label,
  entries: dragSortBook.all.filter(({group}) => group === label).map(entryOf)
}));
