import {PartsEntry, PartsGroup} from '../../parts-listed';
import {dragSortBook, DragSortPart} from '../drag-sort-book';

const {listItemThatDrags, whereItMayLand, theOrderChanges, makingRoom} = dragSortBook;

const listed = ({name, says, minutes, address}: DragSortPart): PartsEntry => ({to: address, name, minutes, says});

export const dragSortListed: readonly PartsGroup[] = [{
  label: 'What the browser already does',
  entries: [listItemThatDrags, whereItMayLand, theOrderChanges].map(listed)
}, {
  label: 'What we build on it',
  entries: [makingRoom].map(listed)
}];
