import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import pointerLiftSource from '@components/DragSortableTable/model/pointerLift.ts?sample';
import surveySource from '@components/DragSortableTable/model/survey.ts?sample';

const columnPart = tableTutorials.ordinalOf('column');

export const LiftPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(pointerLiftSource, 'const row = ('), lines.blank,
    ...carve.unit(surveySource, 'const sizeOf = <'), lines.blank,
    ...carve.unit(surveySource, 'const stackedLength = <'), lines.blank,
    ...carve.unit(surveySource, 'const rowsTop = ('), lines.blank,
    ...carve.unit(surveySource, 'const rowTop = (')
  ]}/></code></pre>
  <PieceNote when={'row runs once for each drag, on pointerdown. The other four run then, on every move of the '
    + 'pointer, and each time the held row is drawn again. stackedLength and sizeOf also run when an arrow key moves '
    + 'a row, and when a column moves.'}>The lift for a
    row. It runs when the pointer goes down on a grip. <code className="monospaced">claim</code>, from
    part {columnPart}, keeps the pointer’s moves coming to the grip wherever the pointer goes. The row is what gets
    carried, so <code className="monospaced">rowTop</code> works out where it stands, from the top of the rows and the
    heights of the rows above it. The body is the last thing in the table, so <code
      className="monospaced">rowsTop</code> starts the rows at the table’s bottom edge less all their heights, which
    leaves the header row out. <code className="monospaced">stackedLength</code> adds those heights up, and <code
      className="monospaced">sizeOf</code> reads each one, or 0 for a row that was not measured. While the row is
    held, <code className="monospaced">rowTop</code> is asked again on every move, with the rows in the order they
    stand in now. The table shifts the row by the difference from where it stood at the lift, so the row stays under
    the pointer when a neighbor gives way. Part {columnPart}’s lift left at once for the first and the last column.
    This one has no such test: every row can move.</PieceNote>
</li>;
