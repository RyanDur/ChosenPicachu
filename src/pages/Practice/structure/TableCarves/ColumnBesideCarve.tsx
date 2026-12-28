import {FC} from 'react';
import tableSource from '@pages/Demos/Tables/Builds/WidenedColumnsTable/Vanilla/widened-columns-table.html?sample';
import widenedColumnsTableSource from '@pages/Demos/Tables/Builds/WidenedColumnsTable/WidenedColumnsTable.tsx?sample';
import {Snippet, lines, carve} from '@pages/Demos/Recipe';
import './ColumnBesideCarve.css';

const tradesHeader = [
  ...carve.between(tableSource, '<th scope="col" class="trades header-cell cell', 'class="menu card rounded-corners lifted sub-title">'),
  lines.aside('        <!-- …ascending, descending and reset… -->'),
  ...carve.between(tableSource, '</menu>', '</th>')
];
const tradesWritten = carve.between(widenedColumnsTableSource, '<DraggableColumn column="trades"', '</DraggableColumn>');

export const ColumnBesideCarve: FC = () =>
  <figure className="carves-beside">
    <Snippet label="HTML" lines={tradesHeader}/>
    <Snippet label="HTML" lines={tradesWritten}/>
    <figcaption className="carves-caption caption">The plain header cell, then the lines in the React build that write
      the same cell.</figcaption>
  </figure>;
