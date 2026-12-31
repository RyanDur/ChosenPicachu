import {FC, ReactNode} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {chartsBook, maybeDefinitionAddress} from '@pages/Demos/Charts/partPages';
import {PartLink, PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, PieceNote, listingHeadings} from '../../tutorial/AnnotatedListing';
import {useControls} from '../../readerSettings/useControls';
import {World} from '../../readerSettings';
import {tableParts, tableTutorials} from '../partPages';
import sortingSource from '@components/DragSortableTable/model/sorting.ts?sample';
import arrangementsSource from '@components/DragSortableTable/model/arrangements.ts?sample';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';
import sortMenuSource from '@components/DragSortableTable/SortMenu.tsx?sample';
import selfMeasuresPath from '@components/DragSortableTable/measurement/selfMeasures.ts?path';
import measuringRefPath from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?path';
import draggableColumnSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import columnHeaderCss from '@components/DragSortableTable/ColumnHeader.css?sample';
import menuCss from '@components/Menu/Menu.css?sample';
import placementCss from '../../../../styles/placement.css?sample';
import menuPath from '@components/Menu/Menu.tsx?path';
import cellsSource from '@components/market/lookbacks/cells.ts?sample';
import arrangedViewSource from '@components/market/lookbacks/arrangedView.ts?sample';
import marketReadsPath from '@components/market/marketReads.ts?path';
import orderedRowsTableSource from '../builds/OrderedRowsTable/OrderedRowsTable.tsx?sample';
import frameHtml from '../builds/OrderedRowsTable/vanilla/ordered-rows-table.html?sample';
import tableBuildPath from '../builds/OrderedRowsTable/OrderedRowsTableBuild.tsx?path';
import keptSortSource from '../keptArrangement/useKeptSort.ts?sample';
import columnSortHookPath from '../keptArrangement/useColumnSort.ts?path';
import columnSortPath from '../ordering/columnSort.ts?path';
import sortTraversalPath from '../keptArrangement/useSortTraversal.ts?path';
import columnSortMessagePath from '../ordering/columnSortMessage.ts?path';
import framedMenusPath from '../frame/vanilla/framedMenus.ts?path';
import historyTraversedMessagePath from '../frame/historyTraversedMessage.ts?path';
import frameMenusSource from '../frame/vanilla/tableBehavior/sortMenus.ts?sample';
import frameRowsPath from '../frame/vanilla/tableBehavior/rows.ts?path';
import dragSortablePath from '../frame/vanilla/dragSortable.ts?path';
import orderingBootSource from '../frame/vanilla/ordering/orderingBoot.ts?sample';
import framedOrderingSource from '../frame/vanilla/ordering/framedOrdering.ts?sample';
import tableFramePath from '../frame/TableFrame/TableFrame.tsx?path';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const rowPart = tableTutorials.ordinalOf('row');
const resizePart = tableTutorials.ordinalOf('resize');
const maybePart = chartsBook.ordinalOf(chartsBook.tradeSocketPart);
const sharedMenuPart = chartsBook.ordinalOf(chartsBook.workspacePart);

const sharedPieces = <>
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

const reportPiece =
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.between(reportSource, 'const move = (', 'sort reset`)')}/></code></pre>
    <PieceNote when="Runs each time the trader chooses from a menu.">The move report for an ordering is the
      case <code className="monospaced">unions.caseOf</code> runs when the report is about a sort: “volume sorted
      descending”, or “volume sort reset”. It goes into the same output element as the other reports.</PieceNote>
  </li>;

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={
        carve.between(sortMenuSource, 'export const SortMenu', '</>;\n};')}/></code></pre>
      <PieceNote when="Drawn once for each header. The click runs each time the trader chooses.">The menu, <code
        className="monospaced">SortMenu</code>. <code className="monospaced">Menu</code> is the shared menu
        from <DemoLink to={chartsBook.address(chartsBook.workspacePart)}>Charts part {sharedMenuPart}</DemoLink>,
        and <code className="monospaced">choosable</code> is the class that gives its choices one look. Each
        choice is an li holding a button, and what the button does when pressed is the sort
        menu’s own. The button’s ref measures how wide the button is, so that
        in <DemoLink to={tableTutorials.addressOf('resize')}>part {resizePart}</DemoLink>, {tableTutorials.nameOf('resize')},
        the trader can’t narrow a column past it. The button names the menu with <code
        className="monospaced">popoverTarget</code> and the menu has <code
        className="monospaced">popover="auto"</code>, so the browser opens it and closes it. The z-index
        part <PartLink part="why-the-popover-wins"/> teaches popovers. The header is also what the trader drags, so both
        stop <code className="monospaced">pointerdown</code> from reaching it, and a press on the menu does not lift the
        column. Each choice is a button that hides the menu with <code
        className="monospaced">popoverTargetAction="hide"</code>. On a click it tells the page through <code
        className="monospaced">onSorted</code>, and records the choice in the table’s own store for the
        report.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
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
    </li>
    {reportPiece}
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    {sharedPieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(frameMenusSource, 'const choose = ('), lines.blank,
        ...carve.unit(frameMenusSource, 'const choosing = ('), lines.blank,
        ...carve.unit(frameMenusSource, 'const keepsColumnStill = ('), lines.blank,
        ...carve.unit(frameMenusSource, 'const wire = (')
      ]}/></code></pre>
      <PieceNote when={'wire runs once for each menu, when the page’s script starts. choose runs each time the trader ' +
        'chooses.'}>Wires each menu. <code className="monospaced">wire</code> finds the header the menu is in and gives
        each of its three buttons a click listener. <code className="monospaced">choosing</code> reads the button’s
        value, turns it into a choice, and <code className="monospaced">choose</code> sends <code
          className="monospaced">sorted</code> from the table element, a custom event like part {rowPart}’s <code
          className="monospaced">row-moved</code>, then records the choice in the table’s own store for the report. The
        header is also what the trader drags, so <code className="monospaced">keepsColumnStill</code> stops <code
          className="monospaced">pointerdown</code> on the menu and its button from reaching it. The menu needs no
        listener to open, or to close on a press elsewhere or the Escape key: the browser does that. A frame can’t hear
        Back and Forward, since they move the page and not the frame. So the page tells the frame, and <code
          className="monospaced">framedMenus</code> closes the open menu.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(orderingBootSource, "table.addEventListener('sorted'", "table.addEventListener('sorted'"),
        lines.blank,
        ...carve.unit(frameMenusSource, 'const announce = ('), lines.blank,
        ...carve.unit(frameMenusSource, 'const sortOf = ('), lines.blank,
        ...carve.unit(frameMenusSource, 'const announceChanged = (')
      ]}/></code></pre>
      <PieceNote when={'The listener runs each time the trader chooses. announceChanged runs each time the state ' +
        'changes.'}>The page’s answer, and the header’s. The page listens for <code
          className="monospaced">sorted</code> and dispatches the action above. After the store changes, <code
          className="monospaced">reseat</code>, from part {rowPart}, moves the rows into the new order. Then <code
          className="monospaced">announceChanged</code> compares the column the rows were ordered by, and which way,
        with the column and the way now. If either changed, <code className="monospaced">announce</code> writes <code
          className="monospaced">aria-sort</code>, the attribute that tells a screen reader a column is sorted and which
        way, on that header and takes it off the others.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedOrderingSource, 'const connectsToPage')}/></code></pre>
      <PieceNote when={'Runs when the page sends its choices or the reader goes Back or Forward, each time the trader ' +
        'chooses, and when a row is carried back to where it began.'}>The frame’s half. When the page sends an ordering,
        the frame orders the rows by it. When the trader chooses, the frame tells the page, and the page writes the
        ordering into the address, or takes it out on a reset. A row carried away and back has still ended the ordering,
        so the frame tells the page the order its rows are in, and the page takes the ordering out of the
        address.</PieceNote>
    </li>
    {reportPiece}
  </AnnotatedListing>
};

const stylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(columnHeaderCss, '.sortable .header-cell .menu-toggle {'), lines.blank,
      ...carve.unit(columnHeaderCss, '.sortable .header-cell .menu-toggle::before {'), lines.blank,
      ...carve.unit(columnHeaderCss, ".sortable [aria-sort='ascending'] .menu-toggle::before {"), lines.blank,
      ...carve.unit(columnHeaderCss, ".sortable [aria-sort='descending'] .menu-toggle::before {"), lines.blank,
      ...carve.elidedFrom(carve.unit(columnHeaderCss, '@media (pointer: coarse) {'), ':has(.resize-handle)',
        `/* … beside the resize handle of part ${resizePart} */`),
      lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="The rules never change. The picture changes when aria-sort does.">The menu’s button, and its
      picture. The button sits at the end of the header, halfway down. Its picture is a character the style sheet draws:
      two arrows when the rows are not ordered by the column, a triangle pointing up for ascending and down for
      descending. The style sheet picks it by reading <code className="monospaced">aria-sort</code> on the header. The
      script states which way the column is sorted, once, and the picture follows from that. Where the main pointer is a
      finger, the button is at least <code className="monospaced">--finger-reach</code> wide and tall, and sits at the
      bottom of the header.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(menuCss, '.menu {'), lines.blank,
      ...carve.unit(placementCss, '@position-try --at-the-foot-of-the-window {'), lines.blank,
      ...carve.unit(placementCss, '@position-try --in-the-middle-of-the-window {'), lines.blank,
      ...carve.unit(menuCss, '@supports not (position-area: block-end)')
    ]}/></code></pre>
    <PieceNote when="Never changes.">Where the menu opens. A popover opens in the middle of the window unless told
      otherwise, and <code className="monospaced">inset: auto</code> clears that. <code
      className="monospaced">position-area</code> places the menu against the button that opened it: below it, reaching
      back toward the start of the line. <code className="monospaced">position-try-fallbacks</code> lists the places
      to try next, in order, when the menu would run past the edge of the window. <code
      className="monospaced">flip-block</code> puts it above the button. The other two are named by the <code
      className="monospaced">@position-try</code> rules under it: the menu stands at the foot of the window, or in
      the middle and no taller than the window. There <code className="monospaced">overflow: auto</code> lets the
      reader scroll to the choices that don’t fit. The <code className="monospaced">@supports</code> block is for a
      browser without <code className="monospaced">position-area</code>: there the menu opens in the middle of the
      window. Where the main pointer is a finger, each choice is as tall as the button.</PieceNote>
  </li>
</AnnotatedListing>;

const markupPieces = <AnnotatedListing heading={listingHeadings.markup}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(frameHtml, '<th scope="col" class="trades', '</th>')}/>
    </code></pre>
    <PieceNote when="The markup never changes. The script writes aria-sort on the header when the ordering changes.">What
      this story adds to the HTML: in each measure’s header, a button and a menu. <code
      className="monospaced">popovertarget</code> on the button holds the menu’s id, and <code
      className="monospaced">popover="auto"</code> on the menu makes it a popover, so the browser opens it on a press of
      the button and closes it on a press elsewhere or the Escape key. On Back and Forward, the script closes it. The
      z-index part <PartLink part="why-the-popover-wins"/> teaches popovers. The button has no text, so <code
      className="monospaced">aria-label</code> names it, and the menu has a name of its own. Each choice is a button
      whose value is the choice. <code className="monospaced">popovertargetaction="hide"</code> closes the menu when one
      is pressed. <code className="monospaced">data-sort-toggle</code> and <code
      className="monospaced">data-sort-menu</code> are how the script finds them.</PieceNote>
  </li>
</AnnotatedListing>;

const sharedCode = [sortingSource.path, arrangementsSource.path, cellsSource.path, arrangedViewSource.path,
  marketReadsPath];

const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, sortMenuSource.path, measuringRefPath, selfMeasuresPath, menuPath,
    orderedRowsTableSource.path,
    tableBuildPath, keptSortSource.path, columnSortHookPath, columnSortPath, sortTraversalPath,
    draggableColumnSource.path, reportSource.path, columnHeaderCss.path, menuCss.path, placementCss.path],
  vanilla: [...sharedCode, frameMenusSource.path, orderingBootSource.path, dragSortablePath, frameRowsPath,
    framedOrderingSource.path, columnSortMessagePath, framedMenusPath, historyTraversedMessagePath, columnSortPath,
    tableBuildPath, tableFramePath, columnSortHookPath, reportSource.path, columnHeaderCss.path, menuCss.path,
    placementCss.path, frameHtml.path]
};

export const MenuListings: FC = () => {
  const {world} = useControls();
  return <>
    {scriptPieces[world]}
    {stylePieces}
    {world === 'vanilla' && markupPieces}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
