import {Survey} from '@components/DragSortableTable/model';

const measured = ({left, columnWidths}: Survey): string =>
  `the table starts ${Math.round(left)}px from the left, and its columns are ${
    Object.values(columnWidths).map(width => Math.round(width)).join(', ')}px wide. Nothing has been measured since.`;

export const tableTold = {measured};
