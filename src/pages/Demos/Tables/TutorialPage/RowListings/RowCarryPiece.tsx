import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import bootSource from '../../builds/ArrangedRowsTable/vanilla/boot.ts?sample';
import carrySource from '../../frame/vanilla/tableMoves/carry.ts?sample';
import rowMovesSource from '../../frame/vanilla/tableMoves/rowMoves.ts?sample';

const columnPart = tableTutorials.ordinalOf('column');

export const RowCarryPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.elided(carve.unit(carrySource, 'const move = ('), 'column: ({held, survey: surveyed})',
      'row: (', `// … the columns, from part ${columnPart}`), lines.blank,
    ...carve.unit(rowMovesSource, 'const beside = ('), lines.blank,
    ...carve.elided(carve.unit(carrySource, 'const tellLanding = ('), 'column: (carried)', 'row: (carried)',
      `// … the columns, from part ${columnPart}`), lines.blank,
    ...carve.unit(bootSource, "table.addEventListener('row-moved'")
  ]}/></code></pre>
  <PieceNote when={'move runs on every move of the pointer while a grip is held, and beside each time a ' +
    'neighbor gives way. tellLanding runs when the grip is let go. The listener runs each time the table sends row-moved.'}>The table tells the page with an
    event. <code className="monospaced">move</code> asks the survey which row is under the pointer. When a neighbor
    gives way, <code className="monospaced">beside</code> records the crossing in the table’s own store, which
    works out how far each row it passed slides. Then it sends <code
      className="monospaced">row-moved</code> from the table element. It is a custom event, one the script names
    itself, and it carries the row, its new place and the order the rows stood in. The page listens for the event,
    turns each row’s name on the page into its key in the page’s store, and dispatches the action above. The table’s
    script never reaches into that store. When the grip is let
    go, <code className="monospaced">tellLanding</code> sends <code className="monospaced">row-landed</code> with
    the new order, or <code className="monospaced">row-carried-home</code> when the row is back where it was
    lifted.</PieceNote>
</li>;
