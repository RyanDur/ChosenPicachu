import {FC} from 'react';
import tableSource from '@pages/Demos/Tables/Builds/WidenedColumnsTable/Vanilla/widened-columns-table.html?sample';
import {Snippet, lines, carve} from '@pages/Demos/Recipe';

const tableTag = carve.between(tableSource, '<table class="sortable fancy-table', '<table class="sortable fancy-table');
const tradesHeader = carve.between(tableSource, '<th scope="col" class="trades header-cell cell', '</th>');

export const HeaderCellCarve: FC = () =>
  <Snippet label="HTML" lines={[...tableTag, lines.aside('<!-- …the caption, then the first header cell… -->'), ...tradesHeader]}/>;
