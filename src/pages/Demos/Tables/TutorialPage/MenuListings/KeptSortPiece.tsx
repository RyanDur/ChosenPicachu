import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import draggableColumnSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import orderedRowsTableSource from '../../builds/OrderedRowsTable/OrderedRowsTable.tsx?sample';
import keptSortSource from '../../keptArrangement/useKeptSort.ts?sample';

export const KeptSortPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(orderedRowsTableSource, '<Headers onColumnMoved', 'onSorted={keptSort.chosen}>'),
    lines.blank,
    ...carve.unit(keptSortSource, 'export const useKeptSort'), lines.blank,
    ...carve.between(draggableColumnSource, 'aria-sort={sorted}', 'aria-sort={sorted}')
  ]}/></code></pre>
  <PieceNote when={'chosen runs each time the trader chooses. given runs when the page arrives and each time the ' +
    'ordering in the address changes. The header is drawn each time the columns change.'}>The page’s answer, and the
    header’s. When the table says a column was sorted, <code className="monospaced">chosen</code> writes the column
    and the direction into the address, and a reset takes them out, so a copied link opens with the same
    ordering. <code className="monospaced">given</code> reads the ordering from the address and dispatches the
    action above to the store that holds the trades. It does the same when the reader goes Back or Forward. The
    header writes the direction the read gave it into <code className="monospaced">aria-sort</code>, the attribute
    that tells a screen reader a column is sorted and which way.</PieceNote>
</li>;
