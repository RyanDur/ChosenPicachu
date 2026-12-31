import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, PieceNote, listingHeadings} from '../../tutorial/AnnotatedListing';
import {useControls} from '../../readerSettings/useControls';
import {World} from '../../readerSettings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts, tableTutorials} from '../partPages';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import pointerLiftSource from '@components/DragSortableTable/model/pointerLift.ts?sample';
import surveySource from '@components/DragSortableTable/model/survey.ts?sample';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import namedSizesPath from '../frame/vanilla/tableBehavior/namedSizes.ts?path';
import surveyedTableSource from '../frame/vanilla/tableBehavior/surveyedTable.ts?sample';
import gripNameSource from '@components/DragSortableTable/model/grip.ts?sample';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';
import travelPath from '@components/DragSortableTable/model/travel.ts?path';
import arrowsPath from '@components/DragSortableTable/model/arrows.ts?path';
import rowGripSource from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx?sample';
import rowGripCss from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.css?sample';
import ownSizesPath from '@components/DragSortableTable/measurement/ownSizes.ts?path';
import selfMeasuresSource from '@components/DragSortableTable/measurement/selfMeasures.ts?sample';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import rowHeaderSource from '@components/DragSortableTable/RowHeader/RowHeader.tsx?sample';
import tablePath from '@components/DragSortableTable/Table.tsx?path';
import bodyPath from '@components/DragSortableTable/Body.tsx?path';
import sortableTableCssPath from '@components/DragSortableTable/SortableTable.css?path';
import marketReadsSource from '@components/market/marketReads.ts?sample';
import arrangedViewSource from '@components/market/lookbacks/arrangedView.ts?sample';
import arrangedRowsTableSource from '../builds/ArrangedRowsTable/ArrangedRowsTable.tsx?sample';
import bootSource from '../builds/ArrangedRowsTable/vanilla/boot.ts?sample';
import frameHtml from '../builds/ArrangedRowsTable/vanilla/arranged-rows-table.html?sample';
import tableBuildPath from '../builds/ArrangedRowsTable/ArrangedRowsTableBuild.tsx?path';
import keptRowsSource from '../keptArrangement/useKeptRows.ts?sample';
import rowTraversalPath from '../keptArrangement/useRowTraversal.ts?path';
import rowOrderHookPath from '../keptArrangement/useRowOrder.ts?path';
import rowOrderPath from '../rowOrder/rowOrder.ts?path';
import chosenRowsPath from '../rowOrder/chosenRows.ts?path';
import rowsMovedPath from '../rowOrder/rowsMovedMessage.ts?path';
import dragSortablePath from '../frame/vanilla/dragSortable.ts?path';
import frameRowGripSource from '../frame/vanilla/tableMoves/rowGrip.ts?sample';
import carrySource from '../frame/vanilla/tableMoves/carry.ts?sample';
import rowMovesSource from '../frame/vanilla/tableMoves/rowMoves.ts?sample';
import cellMotionPath from '../frame/vanilla/tableMoves/cellMotion.ts?path';
import frameRowsSource from '../frame/vanilla/tableBehavior/rows.ts?sample';
import focusKeeperPath from '../frame/vanilla/tableBehavior/focusKeeper.ts?path';
import lookbackKeyPath from '../frame/vanilla/lookbackKey.ts?path';
import framedRowOrderSource from '../frame/vanilla/framedRowOrder.ts?sample';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const columnPart = tableTutorials.ordinalOf('column');
const sortMenuPart = tableTutorials.ordinalOf('menu');
const resizePart = tableTutorials.ordinalOf('resize');

const gripNote = 'The button that lifts the row also carries it. If another element took the pointer ' +
  'partway, Safari would take it from the grip at once, and the row would drop. While the pointer holds a row or a ' +
  'column, the arrow keys move no row, so only one gesture changes the order at a time.';

const sharedPieces = <>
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
  <li className="piece muted-rule-above">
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
  </li>
</>;

const heightsTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(selfMeasuresSource, 'const rowHeader = '), lines.blank,
      ...carve.unit(measuresSource, 'const rowHeights = ')
    ]}/></code></pre>
    <PieceNote when={'A row’s header cell reports when it is drawn and each time its size changes. rowHeights runs once '
      + 'for each drag, inside the lift, and on each up or down arrow pressed on a grip.'}>The survey’s other half.
      Part {columnPart} used the table and the width of each column. A row’s header cell is as tall as its row, so it
      reports the row’s height along with its own padding. <code className="monospaced">rowHeights</code> reads the
      heights back in the order the rows stand.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(surveyedTableSource, 'const rowHeights = '), lines.blank,
      ...carve.unit(surveyedTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'of runs once for each drag, inside the lift. rowHeights also runs on each up or down arrow '
      + 'pressed on a grip.'}>The survey’s other half. Part {columnPart} used the
      table and the width of each column. <code className="monospaced">rowHeights</code> asks the browser how tall each
      row of the body is, in the order the rows stand. <code className="monospaced">of</code> puts the measurements
      together, all taken once for each drag, at the lift.</PieceNote>
  </li>
};

const crossingPiece =
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(surveySource, 'const laidFrom = <'), lines.blank,
      ...carve.unit(surveySource, 'const rowUnder = (')
    ]}/></code></pre>
    <PieceNote when="Runs on every move of the pointer during a drag.">Which row the pointer is over. The first test is
      sideways: when the pointer is left or right of the table, no row gives way. Then <code
      className="monospaced">laidFrom</code> lays the rows out from the
      measurements, starting
      at <code className="monospaced">rowsTop</code>. <code className="monospaced">struckPast</code> is the test from
      part {columnPart} with the same margin, now run against the pointer’s y.</PieceNote>
  </li>;

const reportPiece =
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (',
      'moved to ${landedAt')}/></code></pre>
    <PieceNote when="Runs when a move ends in a new place.">The move report for a row, such as “session moved to 1 of
      5”, is the case <code className="monospaced">unions.caseOf</code> runs when the report is about a row. It goes
      into the same output element as a column’s report, and a screen reader announces it.</PieceNote>
  </li>;

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    {heightsTaken.react}
    {crossingPiece}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(gripNameSource, 'const label = '), lines.blank,
        ...carve.between(rowGripSource, 'export const RowGrip', '</button>;')
      ]}/></code></pre>
      <PieceNote when="Runs each time the row is drawn.">The grip, <code className="monospaced">RowGrip</code>. It is a
        button, so it takes the keyboard’s focus and a screen reader says its name. Safari’s Tab key passes over a
        button that has no tabindex, so the grip writes one. The name comes from <code
        className="monospaced">grip.label</code> and gives the row’s place: “move row 1”. <code
        className="monospaced">useHydration</code> says whether the page’s script is running yet, and until it is the
        button is disabled. The picture inside is hidden from screen readers with <code
        className="monospaced">aria-hidden</code>, since the name already says what the button does.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(rowHeaderSource, 'const landed = (landing'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const carriedHome = ()'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const walkedTo = (to'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const beside = (neighbor'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const lift = (grab'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const moved = (held'), lines.blank,
        ...carve.unit(rowHeaderSource, 'const release = ()'), lines.blank,
        ...carve.between(rowHeaderSource, '<RowGrip position', '{label}')
      ]}/></code></pre>
      <PieceNote when="Runs on pointerdown, on each move while held, when the grip is let go, and on an arrow key.">The
        row’s header cell, <code className="monospaced">RowHeader</code>, which holds the grip. It works as the header
        of part {columnPart} did. On pointerdown it runs the lift and records the drag in the table’s own small store.
        While the grip is held, each move records how far the pointer has drifted and asks the survey which row is under
        it. When a neighbor gives way, <code className="monospaced">beside</code> records the move and tells the page
        through <code className="monospaced">onRowMoved</code>, with the order the rows stood in. An up or down arrow on
        the grip walks the row one place. When a move ends in a new place, <code
        className="monospaced">landed</code> hands the page the new order
        through <code className="monospaced">onRowLanded</code>. When the row is let go where it began, <code
        className="monospaced">carriedHome</code> tells the page that instead. {gripNote} The grip’s ref is a
        function React calls with the button. It measures the button, so that in <DemoLink to={tableTutorials.addressOf('resize')}>part {resizePart}</DemoLink>, {tableTutorials.nameOf('resize')}, the trader can’t narrow the column past it.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.elided(carve.between(arrangedRowsTableSource, '<Body onRowMoved', '</Body>'),
          '<Cell column="trades"', '</Row>', '{/* … one Cell for each measure */}'), lines.blank,
        ...carve.between(keptRowsSource, 'moved: ({row, to, standing}', 'landed: ({standing: landing}')
      ]}/></code></pre>
      <PieceNote when={'The body is drawn each time the rows change. moved runs each time a row changes places, and ' +
        'landed when a move ends in a new place.'}>The body, and the page’s answer. The table draws one <code
          className="monospaced">Row</code> for each row the read handed it, in that order. Each <code
          className="monospaced">Row</code> has its lookback’s key as its React key, so when the order changes React
        moves the rows that are already on the page and makes no new ones. When the table says a row moved, the page
        dispatches the action above to the store that holds the trades. When the move lands, the page writes the new
        order into the address, as it did for the columns in part {columnPart}.</PieceNote>
    </li>
    {reportPiece}
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    {heightsTaken.vanilla}
    {crossingPiece}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(frameRowGripSource, 'const gripping = ('), lines.blank,
        ...carve.unit(frameRowGripSource, 'const wire = (')
      ]}/></code></pre>
      <PieceNote when="wire runs once, when the page’s script starts, and gripping once for each grip.">Wires each
        grip. <code
        className="monospaced">wire</code> goes through the rows, each under its name, and finds the grip in
        each. <code className="monospaced">gripping</code> gives the grip its listeners: the lift on pointerdown, the
        follow while it is held, and the arrow keys, which move the row one place
        through <code className="monospaced">rowMoves.walkTo</code>. When the row’s slide ends, its header cell tells
        the table’s store. <code
        className="monospaced">pointerLift.row</code> and <code className="monospaced">arrows.row</code> are the same
        functions the React build uses, imported from the table’s model. {gripNote}</PieceNote>
    </li>
    <li className="piece muted-rule-above">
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
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(frameRowsSource, 'const reseat = (')}/></code></pre>
      <PieceNote when="Runs each time the state changes.">Moves the rows. <code
        className="monospaced">standing</code> is the order the store now holds, and if the page already matches
        it, <code className="monospaced">reseat</code> leaves. Otherwise it puts each <code
        className="monospaced">tr</code> at its place with <code className="monospaced">insertBefore</code>, which
        moves a row that is already on the page. A browser takes the focus from an element when it is moved, so <code
        className="monospaced">focusKeeper.during</code> gives it back to the grip that had it. Last, each grip’s name
        is rewritten to its new place, such as “move row 2”, and only when it differs.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedRowOrderSource, 'const connectsToPage')}/></code></pre>
      <PieceNote when="Runs when the page sends its choices, and each time a move lands.">The frame’s half. When the
        page sends its choices, the frame puts the rows in the order they carry. When a move lands, the frame tells the
        page the new order, and the page writes it into the address.</PieceNote>
    </li>
    {reportPiece}
  </AnnotatedListing>
};

const stylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(rowGripCss, '.sortable .grip {'), lines.blank,
      ...carve.unit(rowGripCss, '@media (pointer: coarse) {')
    ]}/></code></pre>
    <PieceNote when="Never changes.">The grip’s size. It is a small square with its picture centered. The media query
      asks whether the main pointer is coarse, which is true of a finger. Then the grip is at least <code
      className="monospaced">--finger-reach</code> wide and tall, so a finger can land on it. The open and closed hand,
      and <code className="monospaced">touch-action: none</code>, come from <code
      className="monospaced">grabbable</code>, the class from part {columnPart}.</PieceNote>
  </li>
</AnnotatedListing>;

const markupPieces = <AnnotatedListing heading={listingHeadings.markup}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={[
      ...carve.between(frameHtml, '<tr class="row hover-approached">', '</th>'),
      lines.aside('    <!-- … one cell for each measure -->'), lines.plain('</tr>')
    ]}/></code></pre>
    <PieceNote when="The markup never changes. The script rewrites the grip’s aria-label when rows move.">What this
      story adds to the HTML. Each row’s header cell gets a button before the row’s name. <code
      className="monospaced">data-row-grip</code> is how the script finds it. Its <code
      className="monospaced">aria-label</code> gives the row’s place, and the script rewrites it when rows move. The
      svg is the picture of the grip: two lines, hidden from screen readers. The header cell has an <code
      className="monospaced">aria-label</code> of its own with the row’s name, so the cells beside it are read with
      “this minute” and not with the button’s name. Safari’s Tab key passes over a button that has no tabindex, so the
      grip writes one.</PieceNote>
  </li>
</AnnotatedListing>;

const sharedCode = [
  ...[arrangementsSource, marketReadsSource, arrangedViewSource, pointerLiftSource, surveySource].map(({path}) => path),
  travelPath, arrowsPath, gripNameSource.path
];

const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, rowGripSource.path, rowHeaderSource.path, measuringRefPath, tableMeasuresPath,
    selfMeasuresSource.path,
    ownSizesPath, measuresSource.path, tablePath, bodyPath, arrangedRowsTableSource.path,
    tableBuildPath, keptRowsSource.path, rowOrderHookPath, rowOrderPath, rowTraversalPath, reportSource.path,
    rowGripCss.path, sortableTableCssPath],
  vanilla: [...sharedCode, ownSizesPath, namedSizesPath, surveyedTableSource.path,
    frameRowGripSource.path, carrySource.path, rowMovesSource.path, cellMotionPath, dragSortablePath,
    bootSource.path, lookbackKeyPath,
    frameRowsSource.path, focusKeeperPath, framedRowOrderSource.path, chosenRowsPath, rowsMovedPath, tableBuildPath,
    rowOrderHookPath, rowOrderPath, reportSource.path, rowGripCss.path, sortableTableCssPath, frameHtml.path]
};

export const RowListings: FC = () => {
  const {world} = useControls();
  return <>
    {scriptPieces[world]}
    {stylePieces}
    {world === 'vanilla' && markupPieces}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
