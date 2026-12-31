import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import rowSource from '@components/DragSortableTable/Row.tsx?sample';
import headersSource from '@components/DragSortableTable/Headers.tsx?sample';
import namedCellsSource from '@components/DragSortableTable/namedCells.ts?sample';

export const CellOrderPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(rowSource, 'const order = useTableRead', 'const order = useTableRead'), lines.blank,
    ...carve.between(rowSource, 'return <tr', '</tr>;'), lines.blank,
    ...carve.between(headersSource, '<tr {...tr}', '<tr {...tr}'), lines.blank,
    ...carve.unit(namedCellsSource, 'const inOrder = ')
  ]}/></code></pre>
  <PieceNote when="Runs for each row, each time the order changes.">Puts the cells in order, header row
    included. Each <code className="monospaced">Row</code>, and <code className="monospaced">Headers</code> in the
    table’s head, reads the order of the columns and hands its cells to <code className="monospaced">inOrder</code>,
    which lines them up by the column each one names. Each cell is given its column’s name as its key, so React
    moves the cell that is already on the page and makes no new one.</PieceNote>
</li>;
