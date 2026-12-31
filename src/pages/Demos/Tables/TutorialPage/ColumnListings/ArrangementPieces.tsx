import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableParts, tableTutorials} from '../../partPages';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import marketReadsSource from '@components/market/marketReads.ts?sample';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const sortMenuPart = tableTutorials.ordinalOf('menu');

export const ArrangementPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(arrangementsSource, 'export type Arrangement = {'), lines.blank,
      ...carve.elidedFrom(carve.unit(arrangementsSource, 'export type ArrangementAction ='),
        '| {readonly type: \'rowMoved\'', '// … the other actions'),
      lines.blank,
      ...carve.unit(arrangementsSource, 'const action = '),
      lines.blank,
      ...carve.unit(arrangementsSource, 'const columnMoved = ')
    ]}/></code></pre>
    <PieceNote when="The types never run. columnMoved runs each time a column changes places.">The arrangement, and
      the action that changes it. The arrangement is the names of the columns and of the rows, each in the trader’s
      order. It holds no numbers. Its sort comes in part {sortMenuPart}. The action says which column moved and the
      place it moved to, and <code className="monospaced">action</code> makes the function that builds it, as in
      part {livePart}.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(arrangementsSource, 'const movedTo = '), lines.blank,
      ...carve.between(arrangementsSource, 'columnMoved: (arrangement, {column', 'columns: movedTo(arrangement.columns, column, to)')
    ]}/></code></pre>
    <PieceNote when="Runs each time a column changes places.">The reducer’s answer to that action. It hands back a new
      arrangement with the column at its new place, and leaves the rows and the trades as they were. This is the same
      store as part {livePart}, and arrangement is its third piece.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(marketReadsSource, 'columnsAsMoved: ({arrangement})',
      'rowsInLookbackOrder: ({trades})')}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The read. The table asks the store for its columns and gets
      them in the trader’s order. A new set of numbers asks the same question and gets the same order, so it cannot put
      a column back. This table has no control that sorts or moves a row, so its reads leave both out: the columns
      keep only their moves, and the rows come in lookback order.</PieceNote>
  </li>
</>;
