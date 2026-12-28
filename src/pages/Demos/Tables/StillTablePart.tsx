import {FC, ReactNode} from 'react';
import {
  AnnotatedListing, InkedLines, Mdn, PieceNote, WorkingCode, carve, lines, listingHeadings
} from '../Recipe';
import {ClassGloss} from '@pages/Demos/Accordions';
import {PartLink as ZIndexPartLink} from '@pages/Demos/ZIndexDemo';
import {useControls} from '../Controls';
import type {World} from '../ReaderSettings';
import stillTableSource from './Builds/StillTable/StillTable.tsx?sample';
import headerCellLookSource from './Builds/StillTable/headerCellLook.ts?sample';
import rowHeaderLookSource from './Builds/StillTable/rowHeaderLook.ts?sample';
import numberCellLookSource from './Builds/StillTable/numberCellLook.ts?sample';
import useNumberCellsSource from './Builds/StillTable/useNumberCells.ts?sample';
import stillHtml from './Builds/StillTable/Vanilla/still-table.html?sample';
import stillCss from './Builds/still-table.css?sample';
import tableRoomCss from './table-room.css?sample';
import surfaceCssPath from '../../../styles/surface.css?path';
import snapshotPath from './Builds/StillTable/snapshot.ts?path';
import fillSource from './Builds/StillTable/Vanilla/fill.ts?sample';
import stillScriptPath from './Builds/StillTable/Vanilla/still.main.ts?path';
import pressedCellsSource from './Builds/StillTable/Vanilla/pressedCells.ts?sample';
import framedFillSource from './Builds/StillTable/Vanilla/framedFill.ts?sample';
import shownNumbersPath from './Builds/StillTable/Vanilla/shownNumbers.ts?path';
import numberSetsPath from './Builds/StillTable/numberSets.ts?path';
import numberCellsSource from './numberCells.ts?sample';
import pressedNumberSource from './pressedNumber.ts?sample';
import usePressedNumberPath from './usePressedNumber.ts?path';
import numberSaidPath from './NumberSaid.tsx?path';
import wordsSaidPath from './wordsSaid.ts?path';
import theWordsSaidPath from './theWordsSaid.ts?path';
import useWordsSaidPath from './useWordsSaid.ts?path';
import numberSaidByTheFrameSource from './NumberSaidByTheFrame.tsx?sample';
import numberPressedMessagePath from './numberPressedMessage.ts?path';
import numberSaidMessagePath from './numberSaidMessage.ts?path';
import choicesMessagePath from './choicesMessage.ts?path';
import choicesAppliedMessagePath from './choicesAppliedMessage.ts?path';
import storePath from '@components/store/store.ts?path';
import marketRefusalPath from './Builds/market-refusal.ts?path';
import readerSettingsPath from '../ReaderSettings/reader-settings.ts?path';
import stillPartCssPath from './StillTablePart.css?path';
import stillTableInItsWorldPath from './StillTableInItsWorld.tsx?path';
import columnWidthsChoicePath from './ColumnWidthsChoice.tsx?path';
import numbersChoicePath from './NumbersChoice.tsx?path';
import useChosenForTheTablePath from './useChosenForTheTable.ts?path';
import theReadersChoicesPath from './theReadersChoices.ts?path';
import stillTableAsChosenPath from './StillTableAsChosen.tsx?path';
import tableFramePath from './Frame/TableFrame.tsx?path';
import stillFramePath from './Builds/StillTable/Vanilla/still-frame.ts?path';
import tableSnapshotPath from './Builds/StillTable/table-snapshot.ts?path';
import snapshotHookSource from './useMarketSnapshot.ts?sample';
import recentTradesSource from '../Market/recent-trades.ts?sample';
import tradeTotalsSource from '../Market/trade-totals.ts?sample';
import cellsPath from '../Market/cells.ts?path';
import {Exhibit} from '../Exhibit';
import {stillExhibitName} from './stillExhibitName';
import {HowWeWillKnow, StoryThisPartBuilds, WhatWePutInFrontOfTheTrader} from './Recipe';
import {StillTableAsChosen} from './StillTableAsChosen';
import {classes} from '@components';
import {controlRowLook} from '@pages/Demos/controlRowLook';
import '@pages/Demos/ControlRow.css';
import {ColumnWidthsChoice} from './ColumnWidthsChoice';
import {NumbersChoice} from './NumbersChoice';
import './StillTableChoices.css';
import {WhatTheColumnsDid} from './WhatTheColumnsDid';
import {WorldDial} from './WorldDial';
import {tableParts} from './part-pages';
import {tableTutorials} from './tutorial-pages';
import './StillTablePart.css';

const livePart = tableParts.told('the-live-table-and-the-store').ordinal;

const eachMeasureInJsx = '{/* … one for each measure */}';
const eachMeasureInHtml = '<!-- … one for each measure -->';

const opening = <>
  <p className="paragraph">The sketch crossed two lists: the periods down the side and the measures across the top. The
    table calls a period a lookback, a stretch of time measured back from the newest trade. The measures are how many
    trades arrived, how many were buys and how many were sells, how much bitcoin changed hands, the average price paid
    weighted by volume, which traders call vwap, and how far the price moved.</p>
  <p className="paragraph">We write it with the browser’s own table elements. Each header cell says which way it points:
    down its column, or along its row. From that alone a screen reader can say which lookback and which measure a number
    belongs to, as its reader moves from cell to cell. That takes no script. The line under the table is ours: it
    writes out what a screen reader says, for a reader who isn’t using one. So are the arrow keys, which press the
    next number along.</p>
  <p className="paragraph">One choice is ours: how the columns get their widths. Left alone, the browser sizes each
    column from what is in it, so a longer number widens its column and moves the ones beside it. The control below
    shows both ways.</p>
  <p className="paragraph">Try it with the screen reader your computer already has. On a Mac, Command-F5 starts
    VoiceOver and stops it again. On Windows, Control-Windows-Enter starts Narrator. Move through the table’s cells,
    and each number is read with its lookback and its measure. <a
    className="signpost"
    href="https://support.apple.com/guide/voiceover/webpage-tables-vo27958/mac"
    target="_blank"
    rel="noreferrer">Apple’s guide to tables in VoiceOver</a> and <a
    className="signpost"
    href="https://support.microsoft.com/en-us/windows/complete-guide-to-narrator-e4397a0d-ef4f-b386-d8ae-c172f109bdb1"
    target="_blank"
    rel="noreferrer">Microsoft’s Narrator guide</a> give the keys.</p>
</>;

const markupPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading="React · under each piece, what it means and when it runs">
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.elided(carve.elided(carve.withoutImports(stillTableSource),
        'className={`buys ', '</tr>', eachMeasureInJsx),
      'cellFor(row, \'buys\')', '</tr>)}', eachMeasureInJsx)}/></code></pre>
      <PieceNote when="Runs each time the page is drawn."><code className="monospaced">StillTable</code> is a
        component, a function that writes a piece of the page, as taught in the z-index part <ZIndexPartLink
        part="why-the-popover-wins"/>. It writes the table with the browser’s own elements: a th for each header, a th
        to start each row, and a td for each number. <code className="monospaced">scope="col"</code> says a header names
        every cell under it, and <code className="monospaced">scope="row"</code> every cell beside it, so a screen
        reader says each number with its lookback and its measure. The rows come from the market, filled by the script
        below, and <code className="monospaced">aria-busy</code> tells a screen reader the numbers are still on their
        way. “Show other numbers” swaps in one of three made-up sets. The section around the table
        takes <code className="monospaced">tabindex="0"</code>, so a keyboard can reach it and scroll a table wider than
        the page.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.withoutImports(useNumberCellsSource)}/></code></pre>
      <PieceNote when="Runs for each number, each time the table is drawn."><code
        className="monospaced">cellFor</code> gives each td its classes, its place in the Tab order and what it does
        when pressed. <code className="monospaced">tabIndex</code> is 0 on one number and -1 on the rest, so Tab stops
        once among the numbers, and a script can move the focus to any of them. The 0 is on the pressed number, or on
        the first one before any press. A click presses a number, and so do Enter, Space and the arrow keys. The press
        puts the number in the address, and the line under the table is written from
        there. <code className="monospaced">ringed</code> draws the mark around it.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.withoutImports(headerCellLookSource)}/></code></pre>
      <PieceNote when="Never changes."><ClassGloss/> The classes every header cell ends with: <code
        className="monospaced">header-cell</code> and <code className="monospaced">cell</code>, then the rule after
        the cell and the bar below it. Before them comes the column’s own word and, on the number columns, <code
        className="monospaced">numbers-lined-up</code>, which sets the name against the end of its
        column.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
        ...carve.withoutImports(rowHeaderLookSource), lines.blank, ...carve.withoutImports(numberCellLookSource)
      ]}/></code></pre>
      <PieceNote when="Never changes.">The classes for the cell that names a row and for each number. <code
        className="monospaced">row-header</code> comes first on the one that names the row, and <code
        className="monospaced">numbers-lined-up</code> first on each number, which sets it against the end of its
        column. Then both have <code className="monospaced">cell</code>, the rule after it and the rule below
        it.</PieceNote>
    </li>
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.markup}>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="HTML" lines={carve.between(stillHtml, '<section aria-label', '<caption')}/>
      </code></pre>
      <PieceNote when={'Its class follows the widths choice, and its aria-busy says whether numbers are still on their '
        + 'way.'}>The table, inside a section the style sheet sizes it by. <ClassGloss/> <code
          className="monospaced">edge-room</code> gives the section the padding every part of an exhibit gets, so the
        table sits where the React build’s does. A screen reader says
        the caption when its reader enters the table, and the class <code className="monospaced">off-screen</code> keeps
        it out of sight. <code className="monospaced">tabindex="0"</code> lets a keyboard reach the section, to scroll a
        table wider than the page. <code className="monospaced">aria-busy</code> tells a screen reader the numbers
        are still on their way.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="HTML" lines={carve.elided(carve.between(stillHtml, '<thead>', '</thead>'),
        'class="buys ', '</tr>', eachMeasureInHtml)}/></code></pre>
      <PieceNote when="Never changes.">The head: one header cell for each column. <code
        className="monospaced">scope="col"</code> says the header names every cell under it, so a screen reader can say
        “trades” with each number in that column. The class <code className="monospaced">lookback</code> or <code
        className="monospaced">trades</code> names the column for the style sheet that sets its width. <code
        className="monospaced">numbers-lined-up</code>, on each number and on the header above it, sets them against
        the end of their column. The two muted classes draw the rule after the cell and the bar below it.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="HTML" lines={[
        ...carve.between(stillHtml, '<tbody class="body">', '>—<'),
        lines.aside(`  ${eachMeasureInHtml}`), lines.plain('</tr>'),
        lines.aside('<!-- … one row for each lookback -->'), lines.plain('</tbody>')
      ]}/></code></pre>
      <PieceNote when={'Filled when the page loads, and again at each press of “show other numbers”. '
        + `Part ${livePart} keeps it current.`}>The
        body: one row for each lookback. Each row starts with a header cell of its own. <code
          className="monospaced">scope="row"</code> says it names every cell beside it, so the lookback is said with
        each number in the row. <code className="monospaced">hover-approached</code> tints the row under the
        pointer. <code className="monospaced">tabindex</code> is 0 on the first number and -1 on the rest, so Tab stops
        once among the numbers, and a script can move the focus to any of them. When a number is pressed, the script
        below moves the 0 to it, and the class <code className="monospaced">ringed</code>, which draws the
        mark.</PieceNote>
    </li>
  </AnnotatedListing>
};

const sizedStylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="CSS"
      lines={['.still-table {', '  .fancy-table {', '    width: 100%;', '  }', '}'].map(lines.plain)}/></code></pre>
    <PieceNote when="Never changes.">This is not the site’s code. It is what we would have without the layout rule and
      the widths: the browser sizes each column from what is in it, and each new set of numbers moves the
      columns.</PieceNote>
  </li>
</AnnotatedListing>;

const dealtStylePieces = <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="CSS" lines={[
      ...carve.between(stillCss, '.still-table {', 'min-width: 60.6rem;'),
      lines.plain('  }'), lines.aside('  /* … the cells and the widths, below */'), lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes."><code className="monospaced">table-layout: fixed</code> tells the browser to take
      each column’s width from the header row and keep it. The columns then hold still while the numbers in them
      change. The table is never narrower than <code className="monospaced">min-width</code>. In a narrower space the
      section scrolls sideways.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="CSS" lines={carve.between(stillCss, '.lookback { width', '.change { width')}/>
    </code></pre>
    <PieceNote when="Never changes.">The width each column opens at, as a share of the table. The widths are in the
      style sheet because a width is layout, and the HTML holds only the data.
      Part {tableTutorials.ordinalOf('resize')}’s table opens at widths of its own, sized for headers that carry a menu
      and a handle.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="CSS" lines={carve.between(stillCss, '.body .cell {', '}')}/></code></pre>
    <PieceNote when="Never changes.">What a cell does with a number longer than its column: it keeps to one line and
      cuts the number short, with three dots where it was cut.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="CSS" lines={[
      ...carve.between(stillCss, '  .cell {', 'text-align: left;'), lines.plain('}'), lines.blank,
      ...carve.between(stillCss, '.cell.numbers-lined-up {', '}'), lines.blank,
      ...carve.between(stillCss, '.fancy-table .header-cell.numbers-lined-up {', '}'), lines.blank,
      ...carve.between(tableRoomCss, '.table-room {', '}'), lines.blank,
      ...carve.unit(stillCss, '@container table-room (width <= 700px)')
    ]}/></code></pre>
    <PieceNote when="Never changes.">Where the words sit in each cell: the room around them, the height of the header
      row, the lookbacks against the start of their column, and the numbers against the end of theirs, so their digits
      line up. When the box that holds the table is 700px wide or narrower, the cells and the number headers keep less
      room. <Mdn path="Web/CSS/container"><code className="monospaced">container</code></Mdn> gives that box a
      name, <code className="monospaced">table-room</code>, and lets a rule ask its width. <Mdn
      path="Web/CSS/@container"><code className="monospaced">@container</code></Mdn> is the rule that asks. A media
      query would ask the window instead. In React the window around the table wears the class, and in vanilla the
      frame’s body does, so the table reads the same in either world.</PieceNote>
  </li>
</AnnotatedListing>;

const fetchPieces = <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(recentTradesSource, 'const load =')}/></code></pre>
    <PieceNote when="Runs once, when the page loads.">One request to the exchange for its last thousand trades. The
      answer is checked against the shape we expect, and each row becomes a trade.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const perLookback =')}/></code></pre>
    <PieceNote when="Runs once, when the answer arrives.">Each lookback counts the trades inside it, measured back from
      the newest one, and adds up the buys, sells, volume, vwap and change.</PieceNote>
  </li>
</>;

const arrowPieces = <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
      ...carve.unit(pressedNumberSource, 'const steps'), lines.blank,
      ...carve.unit(pressedNumberSource, 'const keyed ='), lines.blank,
      ...carve.unit(numberCellsSource, 'const keyed =')
    ]}/></code></pre>
    <PieceNote when="Runs at each key pressed on a number.">An arrow key presses the number beside the pressed one and
      moves the focus to it. At the edge of the table it stays where it is. With Alt, Control or Command held, the key
      is left to the browser, which has shortcuts of its own.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.between(pressedNumberSource, 'const saidOf =', '.map(row =>')}/>
    </code></pre>
    <PieceNote when="Runs whenever the pressed number or the numbers in the table change.">The line is the row’s header,
      the column’s header and the number. A screen reader works from the same three, but their order, and whether it
      repeats a header, depends on which one you use. While the number is still a dash there is nothing to say, and
      the line goes on asking for a press.</PieceNote>
  </li>
</>;

const scriptPieces: Record<World, ReactNode> = {
  react: <AnnotatedListing heading={listingHeadings.script}>
    {fetchPieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(snapshotHookSource, 'export const useMarketSnapshot')}/>
      </code></pre>
      <PieceNote when="Asks once, when the page loads, and sets the rows when the answer arrives.">The rows start as
        the lookbacks with a dash for each
        number. When the totals arrive, the rows are set, and React draws the table again.</PieceNote>
    </li>
    {arrowPieces}
  </AnnotatedListing>,
  vanilla: <AnnotatedListing heading={listingHeadings.script}>
    {fetchPieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(fillSource, 'const write =')}/></code></pre>
      <PieceNote when="Runs whenever the table is shown.">Each row’s cells take their numbers as text.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(fillSource, 'const ask =')}/></code></pre>
      <PieceNote when="Runs once, when the frame loads.">It sends the request, then hands on the rows when they
        arrive, or the refusal when the call fails.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const show =')}/></code></pre>
      <PieceNote when={'Runs when the market answers or refuses, when the page first sends the reader’s choices, and '
        + 'again at each change of widths and each press of “show other numbers”.'}>The one place that writes the table:
        the rows, <code className="monospaced">aria-busy</code> and the line under it, all from the numbers being
        shown.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const stand =')}/></code></pre>
      <PieceNote when="Runs once, when the frame loads.">It keeps the market’s answer and the reader’s choice of
        numbers in one store, and shows the table again whenever either changes.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const obey =')}/></code></pre>
      <PieceNote when="Runs when the page first sends the reader’s choices, and again at each change.">It acts on the
        page’s message: it puts the sizing class on the table or takes it off, hands the chosen numbers to the store,
        then tells the page it has done so, so the page can show the table.</PieceNote>
    </li>
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
        ...carve.unit(pressedCellsSource, 'const mark ='), lines.blank,
        ...carve.unit(pressedCellsSource, 'const listen =')
      ]}/></code></pre>
      <PieceNote when="Listens from when the frame loads, and moves the mark whenever the table is shown.">A click
        presses a number, and so do Enter, Space and the arrow keys. <code className="monospaced">mark</code> then gives
        that cell the 0 and the class, and takes them from the others.</PieceNote>
    </li>
    {arrowPieces}
    <li className="piece muted-rule-above">
      <pre className="snippet listing monospaced"><code><InkedLines label="TS" lines={[
        ...carve.unit(framedFillSource, 'const tellTheWords ='), lines.blank,
        ...carve.unit(framedFillSource, 'const pressing ='), lines.blank,
        ...carve.unit(numberSaidByTheFrameSource, 'const hearing ='), lines.blank,
        ...carve.unit(numberSaidByTheFrameSource, 'const tellTheFrame =')
      ]}/></code></pre>
      <PieceNote when="Runs at each press, and whenever the numbers in the frame change.">The table is in a frame, and
        the address and the line are on the page around it, so the two send each other messages. The frame says which
        number was pressed and the words for it. The page puts the number in the address and writes the words under the
        table. When the frame loads, and when the reader goes Back, the page tells the frame which number the address
        holds.</PieceNote>
    </li>
  </AnnotatedListing>
};

const fetchCode = [snapshotPath, recentTradesSource.path, tradeTotalsSource.path, cellsPath];

const numberSaidCode = [numberSaidPath, wordsSaidPath, theWordsSaidPath, useWordsSaidPath];

const workingCode: Record<World, readonly string[]> = {
  react: [stillTableSource.path, headerCellLookSource.path, rowHeaderLookSource.path, numberCellLookSource.path,
    useNumberCellsSource.path, numberCellsSource.path, pressedNumberSource.path, usePressedNumberPath,
    ...numberSaidCode, snapshotHookSource.path, ...fetchCode, numberSetsPath, stillTableInItsWorldPath,
    marketRefusalPath, columnWidthsChoicePath, numbersChoicePath, theReadersChoicesPath, stillTableAsChosenPath,
    useChosenForTheTablePath, stillCss.path, tableRoomCss.path, stillPartCssPath, surfaceCssPath],
  vanilla: [stillHtml.path, stillScriptPath, stillFramePath, fillSource.path, framedFillSource.path,
    pressedCellsSource.path, numberCellsSource.path, pressedNumberSource.path, numberPressedMessagePath,
    numberSaidMessagePath, numberSaidByTheFrameSource.path, usePressedNumberPath, ...numberSaidCode, marketRefusalPath,
    shownNumbersPath, storePath, columnWidthsChoicePath, numbersChoicePath, theReadersChoicesPath,
    stillTableAsChosenPath, useChosenForTheTablePath, tableFramePath, choicesMessagePath, choicesAppliedMessagePath,
    readerSettingsPath, ...fetchCode, numberSetsPath, tableSnapshotPath, stillCss.path, tableRoomCss.path,
    stillPartCssPath, surfaceCssPath]
};

const TheCode: FC = () => {
  const {world, widths} = useControls();
  return <>
    <WorldDial/>
    {markupPieces[world]}
    {widths === 'dealt' ? dealtStylePieces : sizedStylePieces}
    {scriptPieces[world]}
    <WorkingCode paths={workingCode[world]}/>
  </>;
};

export const StillTablePart: FC = () => <>
  <StoryThisPartBuilds/>
  <HowWeWillKnow/>
  <Exhibit name={stillExhibitName}>{opening}
    <fieldset className={classes.of('still-table-choices', controlRowLook)}>
      <legend className="off-screen">the table’s choices</legend>
      <ColumnWidthsChoice/>
      <NumbersChoice/>
    </fieldset>
    <StillTableAsChosen/><TheCode/>
    <WhatTheColumnsDid/>
    <p className="paragraph"><strong className="bold">{`${stillExhibitName}.`}</strong> Headers on both axes, and
      columns sized by what is in them or dealt by the style sheet.</p>
  </Exhibit>
  <WhatWePutInFrontOfTheTrader/>
</>;
