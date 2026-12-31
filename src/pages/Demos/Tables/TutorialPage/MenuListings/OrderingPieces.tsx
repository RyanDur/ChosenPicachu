import {FC} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook, maybeDefinitionAddress} from '@pages/Demos/Charts/partPages';
import {PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableParts, tableTutorials} from '../../partPages';
import sortingSource from '@components/DragSortableTable/model/sorting.ts?sample';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import cellsSource from '@components/market/lookbacks/cells.ts?sample';
import arrangedViewSource from '@components/market/lookbacks/arrangedView.ts?sample';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const rowPart = tableTutorials.ordinalOf('row');
const maybePart = chartsBook.ordinalOf(chartsBook.tradeSocketPart);

export const OrderingPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(sortingSource, 'export type Direction', 'export type Direction'),
      ...carve.between(sortingSource, 'export type Choice', 'export type Choice'), lines.blank,
      ...carve.unit(sortingSource, 'const directionOf = '), lines.blank,
      ...carve.between(arrangementsSource, "| {readonly type: 'sorted'", "| {readonly type: 'sorted'"), lines.blank,
      ...carve.unit(arrangementsSource, 'const action = '),
      lines.blank,
      ...carve.unit(arrangementsSource, 'const sorted = ')
    ]}/></code></pre>
    <PieceNote when={'The types never run. sorted runs each time the trader chooses from a menu, and when the address ' +
      'brings an ordering.'}>The three choices, and the action. Reset is a choice and not a direction, so <code
        className="monospaced">directionOf</code> turns a choice into a Maybe of a direction: some direction for
      ascending or descending, and nothing for reset. Maybe is the type from <DemoLink
        to={maybeDefinitionAddress}>Charts part {maybePart}</DemoLink>. The action carries the column and that Maybe,
      and <code className="monospaced">action</code> makes the function that builds it, as in
      part {livePart}.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(arrangementsSource, 'const unsorted = '), lines.blank,
      ...carve.between(arrangementsSource, 'sorted: (arrangement, {column, direction})', '.orElse(unsorted(arrangement)),')
    ]}/></code></pre>
    <PieceNote when={'Runs each time the trader chooses from a menu, and when the address brings an ordering.'}>The
      reducer’s answer. With a direction it writes the ordering into the arrangement as <code
      className="monospaced">sort</code>: the column and the way. With nothing it hands the arrangement back
      without <code className="monospaced">sort</code>. In both cases the rows the trader arranged stay as they
      were.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(arrangementsSource, 'const standingOf = ('), lines.blank,
      ...carve.unit(sortingSource, 'const ranked = <')
    ]}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The order to show. <PartTermLink
      part="lets-build-this-feature"><code className="monospaced">has</code></PartTermLink> is sand’s check that a
      value is there. With no ordering it is the trader’s rows. With
      one, <code className="monospaced">ranked</code> copies the rows and sorts the copy by each row’s key in the chosen
      column. <code className="monospaced">[...seats]</code> is the copy: <code
      className="monospaced">sort</code> changes the array it is called on, and the trader’s rows have to stay as they
      are. Numbers are compared by subtraction and words in the order of the alphabet. A row with no number yet counts
      as the lowest. For descending the comparison is turned round. The rows change places at once, with no slide. A
      slide shows one move, and an ordering can move every row.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(cellsSource, 'const seated = ('), lines.blank,
      ...carve.unit(arrangedViewSource, 'rowsOf: (arrangement, aggregates) =>')
    ]}/></code></pre>
    <PieceNote when="Runs each time the state changes.">Where the numbers to order by come from. In part {livePart} each
      cell got the text it shows and the number behind it. <code className="monospaced">seated</code> gathers those
      numbers for each row, and <code className="monospaced">sortKeyOf</code> looks one up by row and column.
      So $97,386.16 is compared as 97386.16, and the text is never compared. This read runs each time trades arrive, and
      that is what keeps the rows in order as the numbers change.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(arrangedViewSource, 'columnsOf: arrangement =>')}/></code></pre>
    <PieceNote when="Runs each time the state changes.">The columns read gains one fact: <code
      className="monospaced">sorted</code>. For the column the rows are ordered by it is the direction, and for every
      other column it is undefined. The header shows it.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(arrangementsSource, 'const seatingOf = ('), lines.blank,
      ...carve.unit(arrangementsSource, 'const sortEnded = ('), lines.blank,
      ...carve.between(arrangementsSource, 'rowMoved: (arrangement, {row, to, standing})', 'rows: movedTo(standing, row, to)')
    ]}/></code></pre>
    <PieceNote when="Runs each time a row changes places.">Part {rowPart}’s row move, with the half we left for
      now. <code className="monospaced">standing</code> is the order on the page, which is the order by the measure when
      there is one. <code className="monospaced">sortEnded</code> takes the ordering out and keeps the order on the page
      as the trader’s rows. Then <code className="monospaced">movedTo</code> moves the row within it. So a row moved by
      hand ends the ordering, and the rest stay where the trader last saw them.</PieceNote>
  </li>
</>;
