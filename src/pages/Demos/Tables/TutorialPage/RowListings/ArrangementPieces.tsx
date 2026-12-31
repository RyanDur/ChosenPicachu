import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableParts, tableTutorials} from '../../partPages';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import marketReadsSource from '@components/market/marketReads.ts?sample';
import arrangedViewSource from '@components/market/lookbacks/arrangedView.ts?sample';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const columnPart = tableTutorials.ordinalOf('column');
const sortMenuPart = tableTutorials.ordinalOf('menu');

export const ArrangementPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(arrangementsSource, "| {readonly type: 'rowMoved'", "| {readonly type: 'rowMoved'"), lines.blank,
      ...carve.unit(arrangementsSource, 'const action = '),
      lines.blank,
      ...carve.unit(arrangementsSource, 'const rowMoved = ')
    ]}/></code></pre>
    <PieceNote when="The type never runs. rowMoved runs each time a row changes places.">The action for a row. It says
      which row moved, the place it moved to, and <code className="monospaced">standing</code>: the order the rows were
      in on the page when it moved. <code className="monospaced">action</code> makes the function that builds it, as in
      part {livePart}.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(arrangementsSource, 'rowMoved: (arrangement, {row, to, standing})',
      'rows: movedTo(standing, row, to)')}/></code></pre>
    <PieceNote when="Runs each time a row changes places.">The reducer’s answer. It takes the order the rows stood in
      and puts the row at its new place with <code className="monospaced">movedTo</code>, the function that moved a
      column in part {columnPart}. That becomes the arrangement’s rows. The columns and the trades stay as they
      were. <code className="monospaced">sortEnded</code> belongs to part {sortMenuPart} and changes nothing until
      then.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(marketReadsSource, 'rowsAsMoved: ({arrangement, trades}) =>',
        'markedAgainstLastShown(trades)),'), lines.blank,
      ...carve.between(arrangedViewSource, 'const byLookback', '});')
    ]}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The read from part {livePart}, which now has an order to
      follow. <code className="monospaced">markedAgainstLastShown</code> works the totals out from the trades, as
      before. <code className="monospaced">rowsOf</code> files each lookback’s totals under its key, then walks the
      arrangement’s rows and hands the totals back in that order. A new trade changes the totals and leaves the order
      alone. <code className="monospaced">unsorted</code> leaves out the ordering part {sortMenuPart} adds. With no
      ordering, <code className="monospaced">standingOf</code> gives back the arrangement’s rows as they are. It never
      calls <code className="monospaced">sortKeyOf</code>, which finds the value an ordering goes by.</PieceNote>
  </li>
</>;
