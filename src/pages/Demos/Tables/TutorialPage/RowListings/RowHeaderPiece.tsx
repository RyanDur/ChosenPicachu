import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tablesBook} from '../../partPages';
import dragsSource from '@components/DragSortableTable/model/drags.ts?sample';
import rowHeaderSource from '@components/DragSortableTable/RowHeader/RowHeader.tsx?sample';
import {gripNote} from './gripNote';

export const RowHeaderPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(rowHeaderSource, 'const landed = (landing'), lines.blank,
    ...carve.unit(rowHeaderSource, 'const carriedHome = ()'), lines.blank,
    ...carve.unit(rowHeaderSource, 'const walkedTo = (to'), lines.blank,
    ...carve.unit(dragsSource, 'const anyHeld = '), lines.blank,
    ...carve.unit(rowHeaderSource, 'const beside = (neighbor'), lines.blank,
    ...carve.unit(rowHeaderSource, 'const lift = (grab'), lines.blank,
    ...carve.unit(rowHeaderSource, 'const moved = (held'), lines.blank,
    ...carve.unit(rowHeaderSource, 'const release = ()'), lines.blank,
    ...carve.between(rowHeaderSource, '<RowGrip position', '{label}')
  ]}/></code></pre>
  <PieceNote when="Runs on pointerdown, on each move while held, when the grip is let go, and on an arrow key.">The
    row’s header cell, <code className="monospaced">RowHeader</code>, which holds the grip. It works as the header
    of part {tablesBook.ordinalOf('column')} did. On pointerdown it runs the lift and records the drag in the
    table’s own small store. While the grip is held, each move records how far the pointer has drifted and asks the
    survey which row is under it. When a neighbor gives way, <code className="monospaced">beside</code> records the move
    and tells the page through <code className="monospaced">onRowMoved</code>, with the order the rows stood in. An up
    or down arrow on the grip walks the row one place. When a move ends in a new place, <code
    className="monospaced">landed</code> hands the page the new order
    through <code className="monospaced">onRowLanded</code>. When the row is let go where it began, <code
    className="monospaced">carriedHome</code> tells the page that instead. {gripNote} The grip’s ref is a
    function React calls with the button. It measures the button, so that in <DemoLink to={tablesBook.addressOf('resize')}>part {tablesBook.ordinalOf('resize')}</DemoLink>, {tablesBook.nameOf('resize')}, the trader can’t narrow the column past it.</PieceNote>
</li>;
