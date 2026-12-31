import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tablesBook} from '../../partPages';
import travelSource from '@components/DragSortableTable/model/travel.ts?sample';
import arrowsSource from '@components/DragSortableTable/model/arrows.ts?sample';
import arrangedTableSource from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?sample';
import dragsSource from '@components/DragSortableTable/model/drags.ts?sample';
import draggableColumnSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';

export const DraggableColumnPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(arrangedTableSource, 'const [hand] = useState(', 'const [hand] = useState('), lines.blank,
    ...carve.unit(draggableColumnSource, 'const lift = (grab'),
    ...carve.unit(draggableColumnSource, 'const moved = (held'),
    ...carve.unit(draggableColumnSource, 'const beside = (neighbor'),
    ...carve.unit(draggableColumnSource, 'const landed = (landing'),
    ...carve.unit(draggableColumnSource, 'const walkedTo = (to'),
    ...carve.unit(draggableColumnSource, 'const release = ()'), lines.blank,
    ...carve.between(draggableColumnSource, 'tabIndex={movable', 'walkedTo(to, widths)) : undefined}'), lines.blank,
    ...carve.unit(dragsSource, 'const anyHeld = '), lines.blank,
    ...carve.unit(travelSource, 'const pointer = ('), lines.blank,
    ...carve.unit(arrowsSource, 'const nudgedColumn = ('), lines.blank,
    ...carve.unit(arrowsSource, 'const column: Arrows')
  ]}/></code></pre>
  <PieceNote when={'The store is built once, when the table first appears. The rest runs on pointerdown, on each '
    + 'move while held and each arrow key, and once more when the move ends.'}>The header that can move, <code
      className="monospaced">DraggableColumn</code>. On pointerdown it runs the lift above, with the box the
    table sent on the way down, and records the drag. In a table that sends no box, such as a
    plain <code className="monospaced">table</code> element, the header does not lift. While the header is held,
    each move of the pointer records how far it has drifted, then asks the survey which column is under it. When a
    neighbor gives way, <code className="monospaced">beside</code> records the move and tells the page
    through <code className="monospaced">onColumnMoved</code>. The table keeps the drag in a small store of its
    own, <code className="monospaced">hand</code>, and that is where these dispatches go. It holds only what the
    trader does to the table, and part {tablesBook.ordinalOf('resize')} shows its reducer. The trades, and the order
    the page shows, stay in the page’s store. Each move takes the pointer’s capture again, and once more just after it,
    because a cell that moves in the page loses the capture it held. A lost capture is read as one more move, so the
    drag ends only when the button is up. The header takes the keyboard’s focus only when it can move, and an arrow key
    walks it one place. Its keydown claims only the left and right arrows, with preventDefault, so the page does not
    scroll and every other key keeps its use. An anchored column does not walk, a walk stops short of the anchors, and
    the column and the one it passes both slide into their new seats. A key walk or a release hands the new order
    to <code
      className="monospaced">onColumnLanded</code>, but only when it differs from the order the move began with. If
    the page’s order changes while the column is held, as on a Back, the table lets the column go and the release
    hands nothing. While the pointer holds a column, the arrow keys move no column, so only one gesture changes the
    order at a time.</PieceNote>
</li>;
