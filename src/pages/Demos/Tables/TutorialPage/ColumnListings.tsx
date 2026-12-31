import {FC, ReactNode} from 'react';
import {carve, Line, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, PieceNote, listingHeadings} from '../../tutorial/AnnotatedListing';
import {useControls} from '../../readerSettings/useControls';
import {World} from '../../readerSettings';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook, maybeDefinitionAddress} from '@pages/Demos/Charts/partPages';
import {tableParts, tableTutorials} from '../partPages';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import pointerLiftSource from '@components/DragSortableTable/model/pointerLift.ts?sample';
import surveySource from '@components/DragSortableTable/model/survey.ts?sample';
import ownSizesSource from '@components/DragSortableTable/measurement/ownSizes.ts?sample';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import tableSource from '@components/DragSortableTable/Table.tsx?sample';
import namedSizesSource from '../frame/vanilla/tableBehavior/namedSizes.ts?sample';
import surveyedTableSource from '../frame/vanilla/tableBehavior/surveyedTable.ts?sample';
import travelSource from '@components/DragSortableTable/model/travel.ts?sample';
import arrowsSource from '@components/DragSortableTable/model/arrows.ts?sample';
import dragsPath from '@components/DragSortableTable/model/drags.ts?path';
import tracesPath from '@components/DragSortableTable/model/traces.ts?path';
import tableStatePath from '@components/DragSortableTable/model/tableState.ts?path';
import reducerPath from '@components/DragSortableTable/model/reducer.ts?path';
import tableNowPath from '@components/DragSortableTable/sortableTable/useTableNow.ts?path';
import arrangedTableSource from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?sample';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';
import draggableColumnSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import rowSource from '@components/DragSortableTable/Row.tsx?sample';
import headersSource from '@components/DragSortableTable/Headers.tsx?sample';
import namedCellsSource from '@components/DragSortableTable/namedCells.ts?sample';
import sortableTableCss from '@components/DragSortableTable/SortableTable.css?sample';
import marketReadsSource from '@components/market/marketReads.ts?sample';
import arrangedColumnsTableSource from '../builds/ArrangedColumnsTable/ArrangedColumnsTable.tsx?sample';
import keptColumnsSource from '../keptArrangement/useKeptColumns.ts?sample';
import columnTraversalSource from '../keptArrangement/useColumnTraversal.ts?sample';
import tableBuildPath from '../builds/ArrangedColumnsTable/ArrangedColumnsTableBuild.tsx?path';
import columnOrderPath from '../columnOrder/columnOrder.ts?path';
import columnOrderHookPath from '../keptArrangement/useColumnOrder.ts?path';
import landedEntryPath from '../keptArrangement/landedEntry.ts?path';
import readerArrivalPath from '../keptArrangement/useReaderArrival.ts?path';
import chosenColumnsPath from '../columnOrder/chosenColumns.ts?path';
import choicesMessagePath from '../readerChoices/choicesMessage.ts?path';
import choicesAppliedPath from '../readerChoices/choicesAppliedMessage.ts?path';
import columnsMovedPath from '../columnOrder/columnsMovedMessage.ts?path';
import tableFramePath from '../frame/TableFrame/TableFrame.tsx?path';
import addressedChoicesPath from '../frame/useAddressedChoices.ts?path';
import frameColumnsSource from '../frame/vanilla/tableBehavior/columns.ts?sample';
import framedColumnsSource from '../frame/vanilla/framedColumns.ts?sample';
import frameHtml from '../builds/ArrangedColumnsTable/vanilla/arranged-columns-table.html?sample';
import dragSortableSource from '../frame/vanilla/dragSortable.ts?sample';
import columnGripSource from '../frame/vanilla/tableMoves/columnGrip.ts?sample';
import carrySource from '../frame/vanilla/tableMoves/carry.ts?sample';
import columnMovesSource from '../frame/vanilla/tableMoves/columnMoves.ts?sample';
import cellMotionPath from '../frame/vanilla/tableMoves/cellMotion.ts?path';
import tableBuildCssPath from '../builds/TableBuild.css?path';
import tableRoomCssPath from '../TableRoom.css?path';
import tickedCellCssPath from '../builds/TickedCell.css?path';
import surfaceCssPath from '../../../../styles/surface.css?path';
import bootSource from '../builds/ArrangedColumnsTable/vanilla/boot.ts?sample';
import {Term} from '../Term';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const sortMenuPart = tableTutorials.ordinalOf('menu');
const rowPart = tableTutorials.ordinalOf('row');
const widthPart = tableTutorials.ordinalOf('resize');

const sharedPieces = <>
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
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(pointerLiftSource, 'const claim = '), lines.blank,
      ...carve.unit(pointerLiftSource, 'const pointerIn = '), lines.blank,
      ...carve.unit(pointerLiftSource, 'const column = (')
    ]}/></code></pre>
    <PieceNote when="Runs once for each drag, on pointerdown.">The lift. It runs when the pointer goes down on a
      header. The first and the last column are anchored, so for those it leaves at once. <code
      className="monospaced">setPointerCapture</code> tells the browser to keep sending this header the pointer’s
      moves, wherever the pointer goes. Then it takes the survey, the one set of measurements the drag works
      from, and notes where the header stood and where the pointer was.</PieceNote>
  </li>
</>;

const surveyTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.between(tableSource, 'onPointerDownCapture={', 'onPointerDownCapture={'), lines.blank,
      ...carve.unit(ownSizesSource, 'const box = '), lines.blank,
      ...carve.unit(measuresSource, 'const columnWidths = '), lines.blank,
      ...carve.unit(measuresSource, 'const surveyed = ')
    ]}/></code></pre>
    <PieceNote when={'The table measures itself on every press. surveyed runs once for each drag, inside the lift. '
      + 'columnWidths also runs each time an arrow key moves a column.'}>The
      survey. <code className="monospaced">onPointerDownCapture</code> runs on the way down to whatever was pressed, so
      the table hears the press before the header does. <code className="monospaced">selfMeasures.table</code> takes the
      table’s <code className="monospaced">box</code> and wraps it in an action, which goes to a store of sizes that the
      lift reads. <code
        className="monospaced">getBoundingClientRect</code> asks the browser where a box is and how big it is, which
      makes the browser finish its layout first. Each header measures its own width when it is drawn, and again each
      time its size changes, and sends it to the same store, so <code className="monospaced">columnWidths</code> only
      gathers the widths, in the order the columns stand. Part {widthPart} shows how. The rows’ heights come in
      part {rowPart}. The answer is kept with the drag.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(ownSizesSource, 'const box = '), lines.blank,
      ...carve.unit(namedSizesSource, 'export const namedSizes = <'), lines.blank,
      ...carve.unit(surveyedTableSource, 'const columnWidths = '), lines.blank,
      ...carve.unit(surveyedTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'of runs once for each drag, inside the lift. columnWidths also runs each time an arrow key moves '
      + 'a column.'}>The survey. <code
        className="monospaced">getBoundingClientRect</code> asks the browser where a box is and how big it is, which
      makes the browser finish its layout first. We ask for the table, for each header and for each row’s height, once
      for each drag. <code
        className="monospaced">namedSizes</code> files each size under the name of the column or row it belongs
      to. <code className="monospaced">maybe</code> wraps each part in a <DemoLink
        to={maybeDefinitionAddress}>Maybe</DemoLink>, a value that holds one thing or nothing, and <code
        className="monospaced">some</code> makes one that holds the size. A name with no part or no size is left out.
      Part {rowPart} puts the heights to use. The answer is kept with the drag.</PieceNote>
  </li>
};

const seatRead: Record<World, ReactNode> = {
  react: <><code className="monospaced">maybe</code> wraps that seat in a <DemoLink
    to={maybeDefinitionAddress}>Maybe</DemoLink>, a value that holds one thing or nothing, and <code
    className="monospaced">orElse</code> answers 0 when it holds nothing.</>,
  vanilla: <><code className="monospaced">maybe</code> wraps that seat, as it wrapped each part in the survey, and <code
    className="monospaced">orElse</code> answers 0 when there is no such seat.</>
};

const CrossingPiece: FC = () => {
  const {world} = useControls();
  return <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(surveySource, 'const deadZone = ('), lines.blank,
      ...carve.between(surveySource, 'const held = deadZone(', ': nothing();')
    ]}/></code></pre>
    <PieceNote when="Runs on every move of the pointer during a drag.">When a neighbor gives way. The
      lines from <code className="monospaced">held</code> on are the end of <code
      className="monospaced">struckPast</code>, which answers with the column the pointer has gone far enough into, or
      with nothing. <code className="monospaced">struck</code> is the column the pointer is over, and <code
      className="monospaced">home</code> is where the carried column
      sits. {seatRead[world]} The pointer has to go a quarter of the way
      into the struck column before the two change places, or half the difference in their widths when that is more,
      which is the case when a narrow column passes a much wider one. Without that margin, a narrow column that passed
      a wide one at first touch would leave the wide one under the resting pointer, ready to change places straight
      back.</PieceNote>
  </li>;
};

const reportRead: Record<World, ReactNode> = {
  react: <><DemoLink to={chartsBook.address(chartsBook.workspacePart)}><code
    className="monospaced">unions.caseOf</code></DemoLink> reads the report’s <code
    className="monospaced">type</code> and runs the case named for it.</>,
  vanilla: <><code className="monospaced">unions.caseOf</code> reads the report’s <code
    className="monospaced">type</code>, as it read the drag’s.</>
};

const ReportPiece: FC = () => {
  const {world} = useControls();
  return <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (',
      'moved to column ${landedAt')}/></code></pre>
    <PieceNote when="Runs when a move ends in a new place.">The move report. {reportRead[world]} When a column lands
      somewhere new, the sentence in <code className="monospaced">column</code> goes into the output element after the
      table, and a screen reader announces it.</PieceNote>
  </li>;
};

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    {surveyTaken.react}
    <CrossingPiece/>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(arrangedTableSource, 'const [hand] = useState(', 'const [hand] = useState('), lines.blank,
        ...carve.unit(draggableColumnSource, 'const lift = (grab'),
        ...carve.unit(draggableColumnSource, 'const moved = (held'),
        ...carve.unit(draggableColumnSource, 'const beside = (neighbor'),
        ...carve.unit(draggableColumnSource, 'const landed = (landing'),
        ...carve.unit(draggableColumnSource, 'const walkedTo = (to'),
        ...carve.unit(draggableColumnSource, 'const release = ()'), lines.blank,
        ...carve.between(draggableColumnSource, 'tabIndex={movable', 'walkedTo(to, widths)) : undefined}'), lines.blank,
        ...carve.unit(travelSource, 'const pointer = ('), lines.blank,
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
        trader does to the table, and part {widthPart} shows its reducer. The trades, and the order the page shows, stay
        in the page’s store. Each move takes the pointer’s capture again, and once more just after it, because a cell
        that moves in the page loses the capture it held. A lost capture is read as one more move, so the drag ends only
        when the button is up. The header takes the keyboard’s focus only when it can move, and an arrow key walks it
        one place. Its keydown claims only the left and right arrows, with preventDefault, so the page does not scroll
        and every other key keeps its use. An anchored column does not walk, a walk stops short of the anchors, and the
        column and the one it passes both slide into their new seats. A key walk or a release hands the new order
        to <code
          className="monospaced">onColumnLanded</code>, but only when it differs from the order the move began with. If
        the page’s order changes while the column is held, as on a Back, the table lets the column go and the release
        hands nothing. While the pointer holds a column, the arrow keys move no column, so only one gesture changes the
        order at a time.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(arrangedColumnsTableSource,
        '<Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}>',
        '<Headers onColumnMoved={keptColumns.moved} onColumnLanded={keptColumns.landed}>')}/></code></pre>
      <PieceNote when="Runs each time a column changes places.">The page’s answer. When the table says a column moved,
        the page passes the move to <code className="monospaced">keptColumns.moved</code>. When the move lands, on the
        drop or on the key, it passes the new order
        to <code className="monospaced">keptColumns.landed</code>.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(keptColumnsSource, 'export const useKeptColumns')}/></code></pre>
      <PieceNote when={'moved runs each time a column changes places, and landed when a move ends somewhere new. '
        + 'The effect runs each time the address changes, and the listener each time the reader goes Back or Forward.'}>
        The page hands each move to its store, the same one that holds the trades. When a move lands, it writes the new
        order into the address and marks the entry as its own, so a copied link opens with the same order and a whole
        drag is one step back. Whenever the reader arrives at an address, by a link, by switching builds, or by Back or
        Forward, the store takes the order from it. Only the page’s own writes are skipped, so a write still on its way
        can’t undo a quicker move. If the reader presses Back before React has drawn the landing, the address reads the
        same before and after, and the <Term word="effect">effect</Term> never runs. So the page also
        listens for the browser’s own Back and Forward and takes the order from the entry the reader lands
        on.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS"
        lines={carve.unit(columnTraversalSource, 'export const useColumnTraversal')}/></code></pre>
      <PieceNote when="Runs each time the reader goes Back or Forward.">The browser’s Back and Forward. <code
        className="monospaced">popstate</code> fires on every traversal, even one React never draws, so the page reads
        the order from the entry it lands on.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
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
    </li>
    <ReportPiece/>
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    {surveyTaken.vanilla}
    <CrossingPiece/>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(columnGripSource, 'const gripping = ('), lines.blank,
        ...carve.unit(columnGripSource, 'const wire = ('), lines.blank,
        ...carve.unit(travelSource, 'const pointer = ('), lines.blank,
        ...carve.unit(arrowsSource, 'const column: Arrows')
      ]}/></code></pre>
      <PieceNote when="Runs once, when the frame loads. Its listeners run on pointerdown, on each move while held, on an arrow key and when a slide ends.">Every
        header in the table’s head, each given its listeners when the frame loads: pointerdown, keydown and
        animationend, which tells the table’s store that a slide has ended, and the four the carry adds, which act only
        while a pointer drags it. The anchored first and last lose only their class and
        their place in the Tab order. On pointerdown the header runs the lift above. <code
        className="monospaced">carry.follow</code> passes each move of the held pointer to <code
        className="monospaced">move</code> below, and ends the drag when the pointer is let go. Each move takes the
        pointer’s capture again, and once more just after it, because a cell that moves in the page loses the capture it
        held. A lost capture is read as one more move, so the drag ends only when the button is up. An arrow key walks
        the column one place, through <code className="monospaced">arrows.column</code>. Its keydown claims only the
        left and right arrows, with preventDefault, so the page does not scroll and every other key keeps its use. An
        anchored column does not walk, a walk stops short of the anchors, and the column and the one it passes both
        slide into their new seats.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.elided(carve.unit(carrySource, 'const move = ('),
        'row: ({held, survey: surveyed})', '}));', `// … the rows, from part ${rowPart}`)}/></code></pre>
      <PieceNote when="Runs on every move of the pointer while a header is held.">Each move of the held
        pointer. It records how far the pointer has drifted, then asks <code
        className="monospaced">survey.columnUnder</code> which column is under it. When a neighbor gives way, <code
        className="monospaced">columnMoves.beside</code> below moves the column. <DemoLink
        to={chartsBook.address(chartsBook.workspacePart)}><code
          className="monospaced">unions.caseOf</code></DemoLink> reads the drag’s <code
        className="monospaced">type</code> and runs the case named for it, a column or a row.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(dragSortableSource, 'const hand = tableStore();', 'const hand = tableStore();'), lines.blank,
        ...carve.unit(columnMovesSource, 'const walkTo = ('), lines.blank,
        ...carve.unit(columnMovesSource, 'const beside = ('), lines.blank,
        ...carve.elided(carve.unit(carrySource, 'const tellLanding = ('), 'row: (carried)', '});',
          `// … the rows, from part ${rowPart}`), lines.blank,
        ...carve.unit(carrySource, 'const drop = (')
      ]}/></code></pre>
      <PieceNote when={'The store is built once, when the frame loads. The rest runs each time a column changes '
        + 'places, and once more when the pointer is let go.'}>When a neighbor gives
        way. <code className="monospaced">beside</code> records the
        crossing in the table’s own store, made as <code className="monospaced">hand</code>, which moves the order in
        hand. That store holds only what the trader does to the table, and part {widthPart} shows its reducer. The
        trades, and the order the page shows, stay in the page’s store. The table then sends a <code
          className="monospaced">column-moved</code> event with the column’s name and its new place.
        The table’s store also works out which columns were passed and how far each one slides. The script writes that
        on their cells as classes and custom properties. A custom property is a value set by name on an element and read
        back in the style sheet, which slides the cells. When the pointer is let go, the table
        raises <code className="monospaced">column-landed</code>, but only when the order differs from the one the drag
        began with. An arrow key’s move always ends in a new place, so it raises one each time. If the page’s order
        changes while the column is held, the table lets it go and raises nothing. While the pointer holds a column, the
        arrow keys move no column, so only one gesture changes the order at a time.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(bootSource, "table.addEventListener('column-moved'",
        "table.addEventListener('column-moved'")}/></code></pre>
      <PieceNote when="Runs each time a column changes places.">The page’s answer. When the table says a column moved,
        the page dispatches the action above to its own store, the one that holds the trades.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(bootSource, 'market.subscribe(previous =>', 'market.subscribe(previous =>'), lines.blank,
        ...carve.unit(frameColumnsSource, 'const reconcileColumns = ')
      ]}/></code></pre>
      <PieceNote when={'The listener runs after every action the page’s store is sent. reconcileColumns runs when the '
        + 'store’s order differs from the order on the page.'}>Moves the cells. After each action, the store tells every
        listener four things: the state before the change, how to read the state now, the dispatch, and the action. This
        listener takes only the first. It hands the table the columns as they stood, and when their order has changed,
        the table tells the page outside the frame. For each row of the table, header row included, <code
          className="monospaced">reconcileColumns</code> puts each cell at the place its column now has in the store’s
        order. <code className="monospaced">insertBefore</code> moves a cell that is already on the page, so nothing is
        made or thrown away. A cell that is already in its place is left alone.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedColumnsSource, 'const connectsToPage')}/></code></pre>
      <PieceNote when="Runs when the page sends its choices, and each time a move lands.">The frame’s half. When the
        page sends its choices, the frame puts the columns in the order they carry and says it’s ready. When a move
        lands, the frame tells the page the new order, and the page writes it into the address.</PieceNote>
    </li>
    <ReportPiece/>
  </AnnotatedListing>
};

const stylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(sortableTableCss, '.sortable {', '}'), lines.blank,
      ...carve.between(sortableTableCss, '.grabbable {', 'cursor: grabbing;'), lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes.">How a header that can be carried looks and behaves. The table’s <code
      className="monospaced">user-select: none</code> stops the drag from selecting text, before any script runs. The
      script gives each header that can move the class <code className="monospaced">grabbable</code>, which
      brings <code className="monospaced">touch-action: none</code>, so a finger’s drag doesn’t scroll or zoom, and
      the cursors: an open hand over the header and a closed one while it is pressed.</PieceNote>
  </li>
</AnnotatedListing>;

const oneLevelIn = (nested: readonly Line[]): Line[] => nested.map(line => ({...line, text: `    ${line.text}`}));

const markupPieces = <AnnotatedListing heading={listingHeadings.markup}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={[
      ...carve.between(frameHtml, '<section aria-label', '<section aria-label'),
      ...oneLevelIn([
        ...carve.between(frameHtml, '<table class="sortable', '<table class="sortable'),
        lines.aside('  <!-- … the caption, and the head down to this row -->'),
        ...oneLevelIn([
          ...carve.between(frameHtml, '<th scope="col" class="trades', 'data-column="trades"'),
          lines.plain('</th>')
        ]),
        lines.aside('  <!-- … the rest of the table -->'), lines.plain('</table>'),
        ...carve.between(frameHtml, '<output class="off-screen"', '<output class="off-screen"')
      ]),
      lines.plain('</section>')
    ]}/></code></pre>
    <PieceNote when="Never changes.">What this story adds to the HTML of part {tableParts.overviewOf('the-still-table')
      .ordinal}. The table gets <code className="monospaced">sortable</code>, and <code
      className="monospaced">data-drag-sortable</code>, which tells the script this table’s columns move. <code
      className="monospaced">hide</code> says the carried column leaves nothing behind in its place, and <code
      className="monospaced">animated</code> says its neighbors slide. Each header gets <code
      className="monospaced">data-column</code>, the name the script knows the column by, and <code
      className="monospaced">focus-ringed</code>, so it shows when it has the keyboard’s focus. The script gives each
      header that can move the class <code className="monospaced">grabbable</code> and a tabindex. Each header’s
      name sits in a span whose <code className="monospaced">ellipsis</code> keeps it on one line and, in a column too
      narrow for it, ends it with an ellipsis. The table’s <code className="monospaced">apportioned</code> does the same
      for the cells in the rows. The section’s <code className="monospaced">ticking</code> gives each row room for the
      tick words in forced colors.
      The section’s <code className="monospaced">contained</code> keeps a sideways scroll that reaches the table’s edge
      from moving the page. The output element after the table holds the move report, and its <code
      className="monospaced">for</code> says which table it reports on.</PieceNote>
  </li>
</AnnotatedListing>;

const sharedCode = [arrangementsSource, marketReadsSource, pointerLiftSource, surveySource, travelSource, arrowsSource];

const workingCode: Record<World, readonly string[]> = {
  react: [...[...sharedCode, tableSource, ownSizesSource, measuresSource, draggableColumnSource].map(({path}) => path),
    selfMeasuresPath, measuringRefPath, tableMeasuresPath, tableNowPath, arrangedTableSource.path, dragsPath,
    tracesPath, tableStatePath, reducerPath, arrangedColumnsTableSource.path, tableBuildPath, keptColumnsSource.path,
    columnOrderHookPath, columnOrderPath, landedEntryPath, readerArrivalPath, columnTraversalSource.path,
    ...[rowSource, headersSource, namedCellsSource, reportSource, sortableTableCss].map(({path}) => path),
    tableBuildCssPath, tableRoomCssPath, tickedCellCssPath],
  vanilla: [...[...sharedCode, ownSizesSource, namedSizesSource, surveyedTableSource].map(({path}) => path),
    dragSortableSource.path, columnGripSource.path, carrySource.path,
    columnMovesSource.path, cellMotionPath, bootSource.path, framedColumnsSource.path,
    chosenColumnsPath, choicesMessagePath, choicesAppliedPath, columnsMovedPath, tableBuildPath, tableFramePath,
    columnOrderHookPath, landedEntryPath, columnTraversalSource.path, addressedChoicesPath,
    columnOrderPath, frameColumnsSource.path,
    reportSource.path, sortableTableCss.path, tableBuildCssPath, tableRoomCssPath, tickedCellCssPath, frameHtml.path,
    surfaceCssPath]
};

export const ColumnListings: FC = () => {
  const {world} = useControls();
  return <>
    {scriptPieces[world]}
    {stylePieces}
    {world === 'vanilla' && markupPieces}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
