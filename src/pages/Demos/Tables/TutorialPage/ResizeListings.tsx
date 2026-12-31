import {FC, ReactNode} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {WorkingCode} from '../../tutorial';
import {AnnotatedListing, PieceNote, listingHeadings} from '../../tutorial/AnnotatedListing';
import {useControls} from '../../readerSettings/useControls';
import {World} from '../../readerSettings';
import {tableTutorials} from '../partPages';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';
import measuresSource from '@components/DragSortableTable/model/measures.ts?sample';
import ownSizesSource from '@components/DragSortableTable/measurement/ownSizes.ts?sample';
import selfMeasuresSource from '@components/DragSortableTable/measurement/selfMeasures.ts?sample';
import measuringRefSource from '@components/DragSortableTable/sortableTable/useMeasuringRef.ts?sample';
import arrangedTablePath from '@components/DragSortableTable/sortableTable/useArrangedTable.ts?path';
import tableMeasuresPath from '@components/DragSortableTable/sortableTable/useTableMeasures.ts?path';
import sortMenuPath from '@components/DragSortableTable/SortMenu.tsx?path';
import namedSizesPath from '../frame/vanilla/tableBehavior/namedSizes.ts?path';
import measuredTableSource from '../frame/vanilla/tableBehavior/measuredTable.ts?sample';
import heldWidthsSource from '@components/DragSortableTable/model/heldWidths.ts?sample';
import columnResizesSource from '@components/DragSortableTable/model/columnResizes.ts?sample';
import modifierKeysSource from '@components/modifierKeys.ts?sample';
import reportSource from '@components/DragSortableTable/model/report.ts?sample';
import reducerSource from '@components/DragSortableTable/model/reducer.ts?sample';
import reducersSource from '@components/store/reducers.ts?sample';
import looksSource from '@components/DragSortableTable/model/looks.ts?sample';
import handleSource from '@components/DragSortableTable/ResizeHandle/ResizeHandle.tsx?sample';
import resizeDispatchSource from '@components/DragSortableTable/ResizeHandle/resizeDispatch.ts?sample';
import columnSource from '@components/DragSortableTable/Column.tsx?sample';
import tableCss from '@components/DragSortableTable/Table.css?sample';
import useResizeDispatchPath from '@components/DragSortableTable/ResizeHandle/useResizeDispatch.ts?path';
import draggableColumnPath from '@components/DragSortableTable/DraggableColumn.tsx?path';
import keptSharesSource from '../builds/WidenedColumnsTable/useKeptShares.ts?sample';
import columnSharesHookPath from '../keptArrangement/useColumnShares.ts?path';
import shareTraversalPath from '../keptArrangement/useShareTraversal.ts?path';
import columnSharesPath from '../columnShares/columnShares.ts?path';
import chosenSharesPath from '../columnShares/chosenShares.ts?path';
import columnsResizedMessagePath from '../columnShares/columnsResizedMessage.ts?path';
import sharesForgottenMessagePath from '../columnShares/sharesForgottenMessage.ts?path';
import widenedColumnsTablePath from '../builds/WidenedColumnsTable/WidenedColumnsTable.tsx?path';
import tableBuildCssPath from '../builds/TableBuild.css?path';
import tableBuildPath from '../builds/WidenedColumnsTable/WidenedColumnsTableBuild.tsx?path';
import frameHtml from '../builds/WidenedColumnsTable/vanilla/widened-columns-table.html?sample';
import frameResizeHandleSource from '../frame/vanilla/tableBehavior/resizeHandle.ts?sample';
import frameHeaderSharesSource from '../frame/vanilla/tableBehavior/headerShares.ts?sample';
import wirePartsPath from '../frame/vanilla/tableBehavior/wireParts.ts?path';
import dragSortableSource from '../frame/vanilla/dragSortable.ts?sample';
import framedSharesSource from '../frame/vanilla/framedShares.ts?sample';
import tableFramePath from '../frame/TableFrame/TableFrame.tsx?path';

const awakenSource = {react: heldWidthsSource, vanilla: frameResizeHandleSource};

const awakenCalled: Record<World, ReactNode> = {
  react: <>A handle dispatches <code className="monospaced">awoken</code>, and the store answers
    with <code className="monospaced">awaken</code>.</>,
  vanilla: <><code className="monospaced">awaken</code> is what a handle calls.</>
};

const awakenTiming = 'Runs each time the trader focuses or presses a handle, and on every arrow key.';

const sizesTaken: Record<World, ReactNode> = {
  react: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(selfMeasuresSource, 'const watched = '), lines.blank,
      ...carve.unit(selfMeasuresSource, 'const header = '), lines.blank,
      ...carve.unit(measuringRefSource, 'export const useMeasuringRef')
    ]}/></code></pre>
    <PieceNote when="Runs when the part is first drawn, and again each time its size changes.">Each part measures
      itself. A callback ref is a function React calls with the element once it is on the page. <code
      className="monospaced">useMeasuringRef</code> hands one back,
      and <code className="monospaced">watched</code> measures the element at once, then gives it
      a <code className="monospaced">ResizeObserver</code>, which the browser calls whenever the element’s size changes.
      Each call sends the new size to the table’s measures store, the store of sizes the survey in
      part {tableTutorials.ordinalOf('column')} read. It sits beside the one that holds a drag. The ref returns a
      function, and React calls it when the element leaves the page, so the observer stops. The header, its sort button
      and its handle measure themselves this way, and so do the grip that moves each row and the cell the grip sits in.
      The rows are drawn along with the headers, even while they wait for trades, so every size is in before a link’s
      shares arrive.</PieceNote>
  </li>,
  vanilla: <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={[
      ...carve.unit(measuredTableSource, 'const controls = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const firstCellUnder = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const grippedCellUnder = '), lines.blank,
      ...carve.unit(measuredTableSource, 'const of = ')
    ]}/></code></pre>
    <PieceNote when={'Runs each time the trader focuses or presses a handle, on every arrow key, and when a link ' +
      'brings shares.'}>The script measures the table when it needs the
      sizes. <code className="monospaced">of</code> takes the headers in the order they stand and asks each for its
      sizes: the header and its buttons. <code className="monospaced">namedSizes</code> files each answer under its
      column’s name. <code className="monospaced">controls</code> tells the two buttons apart by the handle’s <code
        className="monospaced">data-resize-handle</code> attribute. <code className="monospaced">firstCellUnder</code> finds the cell under a header in the first row of the body, and <code className="monospaced">grippedCellUnder</code> looks in it for the grip that moves the row. A column without a grip has nothing written for it, and counts 0. The answer has the sizes the arithmetic reads
      from the React world’s measures store, so both worlds share the arithmetic that follows.</PieceNote>
  </li>
};

const widthsTiming =
  'The answer is kept the first time the trader focuses or presses a handle while the store has no shares.';

const sizesReported: Record<World, ReactNode> = {
  react: <>Each part reports its size on its own, so <code className="monospaced">complete</code> answers only once
    every header has reported, and <code className="monospaced">tableWidth</code> adds up the headers’
    widths from there.</>,
  vanilla: <>The script measures every header at once, so <code className="monospaced">complete</code> answers
    the first time it measures the table shown, and <code className="monospaced">tableWidth</code> adds up the
    headers’ widths from there.</>
};

const floorsTiming = 'floors runs each time the trader focuses or presses a handle, on every arrow key, and when a link '
  + 'brings shares. floorOf runs on every trade.';

const SharedPieces: FC = () => {
  const {world} = useControls();
  return <>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(ownSizesSource, 'const pixels = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const header = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const width = '), lines.blank,
        ...carve.unit(ownSizesSource, 'const paddingBefore = ')
      ]}/></code></pre>
      <PieceNote when="Runs each time a header, one of its buttons, a row’s grip or the grip’s cell is measured.">What
        each part reports about itself. <code className="monospaced">getBoundingClientRect</code> asks the browser how
        big a box is. <code className="monospaced">header</code> takes the header’s width, and reads its padding and
        borders from <code className="monospaced">getComputedStyle</code>, the values in force once every rule
        applies. <code className="monospaced">width</code> is how wide one part is, such as a button or a row’s
        grip. <code className="monospaced">paddingBefore</code> is the space a cell keeps before its
        grip.</PieceNote>
    </li>
    {sizesTaken[world]}
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(measuresSource, 'const reportedBy = '), lines.blank,
        ...carve.unit(measuresSource, 'const complete = '), lines.blank,
        ...carve.unit(measuresSource, 'const headerWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const totalWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const tableWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const widths = ')
      ]}/></code></pre>
      <PieceNote when={widthsTiming}>The first measurement as
        shares. <code className="monospaced">widths</code> turns each header’s width into a share: a percentage of all
        of them together. Until the store has shares, from here or from a link that carries them, the widths are the
        style sheet’s, and the script knows none of them. A share still fits when the window changes size. Widths in
        pixels would no longer add up to the table. {sizesReported[world]}</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(heldWidthsSource, 'const measure = '), lines.blank,
        ...carve.unit(awakenSource[world], 'const awaken = ')
      ]}/></code></pre>
      <PieceNote when={awakenTiming}>Keeps the
        measurement. <code className="monospaced">measure</code> puts the shares and the floors, how narrow each
        column may go, into the table’s own small store, the one that holds a drag. <code
        className="monospaced">State</code> is the type of whatever state <code className="monospaced">measure</code> is
        given. <code className="monospaced">{'<State extends HeldWidths>'}</code> says that state must hold the floors
        and may hold the shares, so those are all <code className="monospaced">measure</code> can read. It answers with
        a copy that holds the new ones, and the rest as it came. {awakenCalled[world]} When the store already has shares
        it keeps them and takes only the new floors, so a second press does not measure over the widths the trader has
        set.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(reducerSource, 'const widths = reducers'), lines.blank,
        ...carve.unit(reducerSource, 'const answering:'), lines.blank,
        ...carve.unit(reducersSource, 'const combined = ')
      ]}/></code></pre>
      <PieceNote when="Runs on every action the table’s store is sent.">The table’s reducer, made of four: <code
        className="monospaced">motion</code>, <code className="monospaced">widths</code>, <code
        className="monospaced">dragging</code> and <code className="monospaced">sorting</code>. <code
        className="monospaced">combined</code> passes each action through all four in turn. Each one answers only the
        actions it cares about, and returns the state untouched for the rest. <code
        className="monospaced">widths</code> answers everything a handle does.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(sharesSource, 'const SLIMMEST'), lines.blank,
        ...carve.unit(measuresSource, 'const controlsWidth = '), lines.blank,
        ...carve.unit(measuresSource, 'const roomForRowGrip = '), lines.blank,
        ...carve.unit(measuresSource, 'const roomForButtons = '), lines.blank,
        ...carve.unit(sharesSource, 'const floorShare = '), lines.blank,
        ...carve.unit(measuresSource, 'const floors = '), lines.blank,
        ...carve.unit(measuresSource, 'const sharesAndFloors = '), lines.blank,
        ...carve.unit(sharesSource, 'const floorOf = ')
      ]}/></code></pre>
      <PieceNote when={floorsTiming}>How narrow a column may go. <code
        className="monospaced">controlsWidth</code> adds up the widths of a header’s buttons. The grip that moves a row
        is a button of its column too, and <code className="monospaced">roomForRowGrip</code> adds its width to the
        padding before it. The grip sits below the header, never beside its buttons,
        so <code className="monospaced">roomForButtons</code> takes the wider of the two, not their
        sum. <code className="monospaced">floors</code> adds the header’s borders. Those borders and the padding come
        from <code
        className="monospaced">header</code> above. <code className="monospaced">floorShare</code> takes the wider of
        the two, the buttons or the padding, and turns it into a share. The name has no part in it, so a column can
        narrow past its name, which then ends in an ellipsis. <code className="monospaced">floorOf</code> is the floor
        that is used: that share, or 5% of the table when that is
        more. <code className="monospaced">sharesAndFloors</code> gives a handle the shares and the floors together, or
        nothing while a header’s size is still missing.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(sharesSource, 'const traded = '), lines.blank,
        ...carve.unit(sharesSource, 'const neighborOf = ')
      ]}/></code></pre>
      <PieceNote when="Runs on every move of a held handle, and on every arrow key.">The trade. The table keeps its
        width, so a column widens only by taking from a neighbor. <code className="monospaced">given</code> is how much
        changes hands: the amount asked for, cut so that neither column goes under its floor. The column gains it and
        the neighbor gives it up, so the shares still add up to
        100. <code className="monospaced">neighborOf</code> picks the neighbor: the next column, or the one before for
        the last column.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(sharesSource, 'const grippedAt = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const gripFor = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const heldByAnother = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const grip = '), lines.blank,
        ...carve.unit(sharesSource, 'const sought = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const gripOf = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const dragHandle = ')
      ]}/></code></pre>
      <PieceNote when={'grippedAt and grip run once for each press. sought and dragHandle run on every move of the ' +
        'pointer.'}>The handle, held by a pointer. <code
          className="monospaced">ResizableColumns</code> is the shares, the floors, the resize under way and the last
        report, and those are all <code className="monospaced">gripFor</code>, <code
          className="monospaced">heldByAnother</code>, <code className="monospaced">grip</code>, <code
          className="monospaced">gripOf</code> and <code className="monospaced">dragHandle</code> can
        read. <code className="monospaced">grippedAt</code> notes where the pointer went down and how many pixels one
        share is: <code className="monospaced">tableWidth</code> over 100. <code
          className="monospaced">gripFor</code> keeps that, the pointer’s id, and the shares as they were, <code
          className="monospaced">began</code>. <code className="monospaced">sought</code> turns the pointer’s distance
        from where it went down into shares, and <code className="monospaced">dragHandle</code> trades that whole
        distance from <code className="monospaced">began</code>. Every move starts again from there. So when a floor
        stops the column and the pointer goes on, the column waits until the pointer comes back to that place, and a
        drag that returns to where it started leaves the widths as they were. The id is for a second finger: <code
          className="monospaced">heldByAnother</code> turns its press away, and <code
          className="monospaced">gripOf</code> finds no grip for its moves.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(sharesSource, 'const step = 2;', 'const step = 2;'), lines.blank,
        ...carve.unit(sharesSource, 'const arrowTrades'), lines.blank,
        ...carve.unit(modifierKeysSource, 'const isBrowserShortcut = '), lines.blank,
        ...carve.unit(sharesSource, 'const resizeArrows = '), lines.blank,
        ...carve.unit(sharesSource, 'const resizeArrowLifted = ')
      ]}/></code></pre>
      <PieceNote when="Runs on each arrow key, and when it comes up.">The handle, by keyboard. The right arrow trades
        two shares toward the column and the left arrow two away. An arrow pressed with Alt, Control or Command is a
        shortcut of the browser’s. <code className="monospaced">isBrowserShortcut</code> says so, and the handle leaves
        the key alone. <code className="monospaced">stopPropagation</code> keeps the key from reaching the header, where
        the same arrows move the column. <code className="monospaced">resizeArrowLifted</code> tells the table when the
        key comes up, which is when a keyed resize ends.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(columnResizesSource, 'const endColumnResize = '), lines.blank,
        ...carve.between(reportSource, 'const move = (', 'shares.wholePercent(share)}%`,'), lines.blank,
        ...carve.unit(sharesSource, 'const withoutFloatNoise = '), lines.blank,
        ...carve.unit(sharesSource, 'const wholePercent = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const startedAt = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const namedShare = '), lines.blank,
        ...carve.unit(sharesSource, 'const resizeLabel = ')
      ]}/></code></pre>
      <PieceNote when={'endColumnResize runs when the handle is let go, the key comes up, or the focus leaves. resizeLabel ' +
        'runs each time the handle’s name is written.'}>When a resize ends. <code
          className="monospaced">endColumnResize</code> compares the share the column has now with the one it started
        from, as whole percents. If they differ it writes a report, such as “vwap resized to 19%”, into the same output
        element as the other reports. That sentence is the case <code className="monospaced">unions.caseOf</code> runs
        when the report is about a share. <code className="monospaced">resizeLabel</code> is the handle’s name, which
        gives the column and its share once it has one: “resize vwap, 19%”. While a resize is under way <code
          className="monospaced">namedShare</code> answers with the share it started from, so the name of the button in
        focus does not change at every step.</PieceNote>
    </li>
  </>;
};

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    <SharedPieces/>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.between(handleSource, 'export const ResizeHandle', 'onLostPointerCapture={release}/>;\n};')
      ]}/></code></pre>
      <PieceNote when={'Drawn once for each header. The listeners run on focus, press, move, release and key, and the ' +
        'check runs each time the columns change places.'}>The
        handle, <code
          className="monospaced">ResizeHandle</code>. It is a button, so it takes the focus and has a name. Its callback
        ref, <code
          className="monospaced">keepResizeButton</code>, keeps the button for the check below and measures the handle’s
        width the way the other parts do. Safari’s
        Tab key passes over a button that has no tabindex, so the handle writes one. On focus it turns the sizes in the
        measures store into shares, so the arrow keys have shares to trade. <code
          className="monospaced">complete</code> holds the sizes until every header has reported its
        own, so no shares are made from part of a table. On <code className="monospaced">pointerdown</code> it stops the
        press from reaching the header, which would lift the column, then keeps the pointer with <code
          className="monospaced">setPointerCapture</code>, takes the shares, and records the grip. While it is held,
        each move dispatches <code className="monospaced">handleDragged</code>. Letting go, a cancelled pointer and a
        lost capture all end the resize the same way, and so does a move with no button down, which means the button
        came up where the handle could not hear it. When a column moves while its handle is held, React moves the
        header, and the browser may never tell the handle that the move took its pointer. So once the move is drawn, the
        held handle asks whether it still has the pointer, and ends the resize if it does not. That check, <code
          className="monospaced">releaseLostHold</code>, is an effect event, made with React’s <code
          className="monospaced">useEffectEvent</code>. It reads the latest store and dispatch each time it runs, and
        neither one makes it run. The effect runs it when the columns change places. The order is a new list on every
        render, so the effect watches <code className="monospaced">columnsInPlace</code>, the column names joined into
        one string, which changes only when the columns move. Every dispatch goes to
        the table’s own store.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(looksSource, 'const headerNeeds = '), lines.blank,
        ...carve.between(columnSource, "style={{'--share'", "style={{'--share'"), lines.blank,
        ...carve.unit(sharesSource, 'const width = ')
      ]}/></code></pre>
      <PieceNote when="Runs each time the header is drawn.">How a share reaches the page. Once a header has a share it
        gets the class <code className="monospaced">shared</code>, and the share goes onto it as <code
        className="monospaced">--share</code>, written as a percentage. That is a custom property: a value set by name
        on an element and read back in the style sheet. The script sets no width. Before the first measurement there is
        no share, so the header has neither and the style sheet’s own width stands.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(columnResizesSource, 'const finished = '), lines.blank,
        ...carve.unit(resizeDispatchSource, 'const reporting = '), lines.blank,
        ...carve.unit(keptSharesSource, 'export const useKeptShares'), lines.blank,
        ...carve.unit(heldWidthsSource, 'const give = ')
      ]}/></code></pre>
      <PieceNote when={'reporting runs on every dispatch from a handle. giveShares runs when the page arrives, when the ' +
        'shares in the address change, and when the reader goes Back or Forward.'}>The page’s answer. <code
          className="monospaced">reporting</code> dispatches to the table’s store, and when that ended a resize with a
        new report it hands the page the shares. The page writes them into the address, so a copied link opens with the
        same widths. Going the other way, <code className="monospaced">giveShares</code> takes the shares in the address
        to the table’s store. The link may come from a wider window, so <code className="monospaced">give</code> first
        raises any column that is under its floor here. If the window narrows later,
        the shares stay as they are. When the address has no shares the store forgets its own, and the style sheet’s
        widths come back.</PieceNote>
    </li>
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    <SharedPieces/>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(frameResizeHandleSource, 'const resizing = '), lines.blank,
        ...carve.unit(frameResizeHandleSource, 'export const resizeHandle = ')
      ]}/></code></pre>
      <PieceNote when="resizing runs once for each handle, when the page’s script starts.">Wires each handle. <code
        className="monospaced">resizeHandle</code> finds the handle’s header and the column it names. <code
        className="monospaced">resizing</code> gives the handle its listeners: measure on <code
        className="monospaced">focus</code>, so the arrow keys have shares to trade, grip on <code
        className="monospaced">pointerdown</code>, trade on each move while it is held, and end on release, key up
        or <code className="monospaced">blur</code>. <code className="monospaced">stopPropagation</code> keeps the press
        from reaching the header, which would lift the column, and <code
        className="monospaced">setPointerCapture</code> keeps the pointer with the handle wherever it goes. A move with
        no button down ends the resize too: the button came up where the handle could not hear it. Each listener
        dispatches to the table’s own store, and when that gives a new report the script writes it to the
        page.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(frameHeaderSharesSource, 'const labelHandle = '), lines.blank,
        ...carve.unit(frameHeaderSharesSource, 'const dressColumn = '), lines.blank,
        ...carve.unit(frameHeaderSharesSource, 'const undressColumn = '), lines.blank,
        ...carve.unit(frameHeaderSharesSource, 'const dress = ')
      ]}/></code></pre>
      <PieceNote when="Runs when the shares change, when a resize begins or ends, and when columns change places.">How
        a share reaches the page. After the store changes, <code className="monospaced">dress</code> goes through the
        columns. <code className="monospaced">dressColumn</code> gives each header the class <code
        className="monospaced">shared</code>, writes its share as <code className="monospaced">--share</code>, and
        rewrites the handle’s name. <code className="monospaced">--share</code> is a custom property, like the ones that
        slide a column in part {tableTutorials.ordinalOf('column')}. The script sets no width. While the store has no
        shares, <code
        className="monospaced">undressColumn</code> takes all of that off, and the style sheet’s own widths
        stand.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing"><code><InkedLines label="TS" lines={[
        ...carve.unit(framedSharesSource, 'const connectsToPage = '), lines.blank,
        ...carve.unit(columnResizesSource, 'const finished = '), lines.blank,
        ...carve.between(dragSortableSource, 'hand.subscribe((previous, current) =>\n    columnResizes.finished',
          'hand.dispatch(tableActions.widthsForgotten()));'), lines.blank,
        ...carve.unit(heldWidthsSource, 'const give = ')
      ]}/></code></pre>
      <PieceNote when={'Runs when the page sends its choices, when the reader goes Back or Forward, and each time a ' +
        'resize ends with a new share.'}>The frame’s half. When a resize ends with a new report, the frame tells the
        page the shares, and the page writes them into the address, so a copied link opens with the same widths. When
        the page sends shares, the frame gives them to the table’s store. The link may come from a wider window,
        so <code
          className="monospaced">give</code> first raises any column that is under its floor here. If the window narrows
        later, the shares stay as they are. When the page says the address has none, the store forgets its own, and
        the style sheet’s widths come back.</PieceNote>
    </li>
  </AnnotatedListing>
};

const stylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(tableCss, '.resize-handle {'), lines.blank,
      ...carve.unit(tableCss, '.fancy-table.apportioned .header-cell.shared {'), lines.blank,
      ...carve.unit(tableCss, '@media (pointer: fine) {\n  .resize-handle {'), lines.blank,
      ...carve.unit(tableCss, '@media (pointer: coarse) {\n  .resize-handle {')
    ]}/></code></pre>
    <PieceNote when="The rules never change. A column’s width changes when --share does.">The handle, and the width. The
      handle is laid over the end of its header, from top to bottom, and its <code
      className="monospaced">::after</code> is the bar the trader sees. <code
      className="monospaced">touch-action: none</code> keeps a finger’s drag from scrolling the page, and the
      cursor shows a column being resized. The rule for <code
      className="monospaced">shared</code> is where the layout happens: the header’s width is whatever <code
      className="monospaced">--share</code> says. The table’s layout is fixed, so the browser takes each column’s width
      from its header and not from what the cells hold. The script supplied the number and the style sheet lays the
      column out. The two media queries give the handle more room to press: a little for a mouse, and a finger’s reach
      along the bottom of the header for a finger.</PieceNote>
  </li>
</AnnotatedListing>;

const markupPieces = <AnnotatedListing heading={listingHeadings.markup}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(frameHtml,
      '<button type="button" tabindex="0" data-resize-handle', 'aria-label="resize lookback"></button>')}/></code></pre>
    <PieceNote when="The markup never changes. The script rewrites the aria-label when the column’s share changes.">What
      this story adds to the HTML: one button at the end of each header. It has no text, so <code
      className="monospaced">aria-label</code> names it. <code className="monospaced">data-resize-handle</code> is how
      the script finds it. <code className="monospaced">held-bar-after</code> draws its bar, and <code
      className="monospaced">focus-ringed</code> shows when it has the keyboard’s focus. Safari’s Tab key passes
      over a button that has no tabindex, so the handle writes one.</PieceNote>
  </li>
</AnnotatedListing>;

const sharedCode = [
  sharesSource, measuresSource, ownSizesSource, heldWidthsSource, columnResizesSource, reducerSource, reducersSource,
  modifierKeysSource, reportSource
].map(({path}) => path);

const workingCode: Record<World, readonly string[]> = {
  react: [...sharedCode, handleSource.path, selfMeasuresSource.path, measuringRefSource.path, tableMeasuresPath,
    arrangedTablePath,
    sortMenuPath, resizeDispatchSource.path, useResizeDispatchPath, keptSharesSource.path, columnSharesHookPath,
    shareTraversalPath, columnSharesPath, widenedColumnsTablePath, tableBuildPath, draggableColumnPath,
    columnSource.path, looksSource.path, tableCss.path, tableBuildCssPath],
  vanilla: [...sharedCode, frameResizeHandleSource.path, namedSizesPath, measuredTableSource.path,
    frameHeaderSharesSource.path, wirePartsPath,
    dragSortableSource.path, framedSharesSource.path, chosenSharesPath, columnsResizedMessagePath,
    sharesForgottenMessagePath, columnSharesPath, tableBuildPath, tableFramePath, columnSharesHookPath, tableCss.path,
    tableBuildCssPath, frameHtml.path]
};

export const ResizeListings: FC = () => {
  const {world} = useControls();
  return <>
    {scriptPieces[world]}
    {stylePieces}
    {world === 'vanilla' && markupPieces}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};
