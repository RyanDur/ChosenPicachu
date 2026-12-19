import {FC, ReactNode} from 'react';
import {Codes, Mdn, Reveal, Says, Snippet, Step, StepHeading, Steps, Tell, Want, Words, lines, carve} from '../../Recipe';
import {useControls} from '../../Controls';
import type {World} from '../../ReaderSettings';
import {Term} from './Term';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';
import modifiersSource from '@components/modifiers.ts?sample';
import resizeSource from '@components/DragSortableTable/ResizeHandle.tsx?sample';
import stateSource from '@components/DragSortableTable/model/table-state.ts?sample';
import baseCss from '@components/DragSortableTable/Table.css?sample';
import surfaceCss from '../../../../styles/surface.css?sample';
import widenedTable from '../Builds/WidenedColumnsTable/Vanilla/widened-columns-table.html?sample';
import headerSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import looksSource from '@components/DragSortableTable/model/looks.ts?sample';
import frameResize from '../Frame/Vanilla/table/resize.ts?sample';
import frameHandle from '../Frame/Vanilla/table/handle.ts?sample';
import stillCss from '../Builds/still-table.css?sample';
import widenedCss from '../Builds/WidenedColumnsTable/widened-columns.css?sample';
import lostHoldSource from '@components/DragSortableTable/lostHold.ts?sample';
import {DemoLink} from '@pages/Demos/DemoLink';
import {tableParts} from '../part-pages';
import {TheImplementation} from './steps';
import {WhatACustomPropertyIs} from './WhatACustomPropertyIs';
import {WhatTheDomIs} from './WhatTheDomIs';
import '../../Recipe/Recipe.css';
import {tableTutorials} from '../tutorial-pages';
import {buildRegion} from './build-region';
import {StepsOneAtATime} from './StepsOneAtATime';

const ledgerCodes: Record<World, ReactNode> = {
  react: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(sharesSource, 'const measuredWidths'), lines.blank,
      ...carve.unit(looksSource, 'const headerNeeds')
    ]}/>
    <Snippet label="HTML" lines={[
      ...carve.between(headerSource, 'className={classes.of(', '...looks.headerNeeds(movable, width)'), lines.blank,
      ...carve.between(headerSource, "'--share': width.map(shares.width)", "'--share': width.map(shares.width)")
    ]}/>
    <Snippet label="CSS" lines={[
      ...carve.unit(baseCss, '.fancy-table.apportioned .header-cell.shared {'), lines.blank,
      ...carve.unit(stillCss, '.fancy-table {'), lines.blank,
      ...carve.unit(stillCss, '.fancy-table:has(.grip) {'), lines.blank,
      ...carve.unit(widenedCss, '.still-table.widened-columns .fancy-table:has(.menu-toggle) {'), lines.blank,
      ...carve.unit(widenedCss, '.still-table.widened-columns :where(.fancy-table:has(.menu-toggle)) {')
    ]}/>
  </Codes>,
  vanilla: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(sharesSource, 'const measuredWidths'), lines.blank,
      ...carve.unit(frameHandle, 'const awaken = ')
    ]}/>
    <Snippet label="TS" lines={[
      ...carve.unit(frameResize, 'const dressColumn = ')
    ]}/>
    <Snippet label="CSS" lines={[
      ...carve.unit(baseCss, '.fancy-table.apportioned .header-cell.shared {'), lines.blank,
      ...carve.unit(stillCss, '.fancy-table {'), lines.blank,
      ...carve.unit(stillCss, '.fancy-table:has(.grip) {'), lines.blank,
      ...carve.unit(widenedCss, '.still-table.widened-columns .fancy-table:has(.menu-toggle) {'), lines.blank,
      ...carve.unit(widenedCss, '.still-table.widened-columns :where(.fancy-table:has(.menu-toggle)) {')
    ]}/>
  </Codes>
};

const edgeMarkup: Record<World, ReactNode> = {
  react: <Snippet label="HTML" lines={[
    ...carve.between(headerSource, 'return <th {...th}', '{children}')
  ]}/>,
  vanilla: <Snippet label="HTML" lines={[
    ...carve.between(widenedTable, '<th scope="col" class="trades header-cell cell', 'aria-label="sort trades"></button>'), lines.blank,
    ...carve.between(widenedTable, '</menu>', '</th>')
  ]}/>
};

const SpokenLabel: FC = () =>
  <Snippet label="TS" lines={[
    ...carve.unit(sharesSource, 'const resizeLabel')
  ]}/>;

const handleMarkup: Record<World, ReactNode> = {
  react: <Snippet label="HTML" lines={[
    ...carve.between(resizeSource, '<button type="button"', 'aria-label={shares.resizeLabel(column, namedShare)}')
  ]}/>,
  vanilla: <Snippet label="HTML" lines={[
    ...carve.between(widenedTable, '<button type="button" tabindex="0" data-resize-handle', 'aria-label="resize lookback"></button>')
  ]}/>
};

const labelHoldsItsShare = ' While a drag or a held arrow key is under way the label keeps the share it began with and takes the new one when the move ends, so the name under focus does not change at every step.';

const handleSays: Record<World, ReactNode> = {
  react: <Says>The handle is announced by name from the start, and once the ledger
    exists its label states the <Term word="share">share</Term> too.{labelHoldsItsShare} It pins itself to the
    header’s end edge. The button is a grid container whose only item is the 8px line
    its <code className="monospaced">::after</code> paints, and padding makes it wider than the line, so the pointer
    has room to land. Under a mouse it is 24px wide and as tall as the header cell, at its end edge, with the line at
    its end. <code className="monospaced">Table.css</code> sets that size and place. On a touchscreen it is a 44px
    square at the bottom of the cell, with the line in its middle.
    The <code className="monospaced">col-resize</code> <Mdn path="Web/CSS/cursor">cursor</Mdn> offers the gesture,
    and <Mdn path="Web/CSS/touch-action"><code className="monospaced">touch-action: none</code></Mdn> lets the pointer
    drag it on a touchscreen. Until the page’s script runs the handle is disabled. It takes no focus and no press,
    offers no resize cursor, and draws no line under the pointer. The sample’s <code
    className="monospaced">hydrated</code> is <code className="monospaced">useHydrated()</code>, true once the page’s
    script has run.</Says>,
  vanilla: <>
    <Says>The handle is focusable from the start, announced by the name the markup gives it, and
      once the ledger exists <code className="monospaced">dressColumn</code> rewrites that label to state
      the <Term word="share">share</Term> too.{labelHoldsItsShare} It pins itself to the header’s end edge. The button is
      a grid container whose only item is the 8px line its <code className="monospaced">::after</code> paints, and
      padding makes it wider than the line, so the pointer has room to land. Under a mouse it is 24px wide and as tall
      as the header cell, at its end edge, with the line at its end. <code
      className="monospaced">Table.css</code> sets that size and place. On a touchscreen it is a 44px
      square at the bottom of the cell, with the line in its
      middle. The <code className="monospaced">col-resize</code> <Mdn path="Web/CSS/cursor">cursor</Mdn> offers the
      gesture, and <Mdn path="Web/CSS/touch-action"><code className="monospaced">touch-action: none</code></Mdn> lets
      the pointer drag it on a touchscreen. The frame’s handles are enabled from the start, so the
      sample’s <code className="monospaced">:not(:disabled)</code> and <code className="monospaced">:enabled</code> always
      match here; they matter in the React world, where the handle waits for the page’s script.</Says>
    <Says>In the vanilla build the handle is the button the page writes,
      flagged <code className="monospaced">data-resize-handle</code>. The frame’s script
      calls <code className="monospaced">dragSortable</code>, which attaches the resize to that button, once; when its
      column moves, the header moves with its listeners.</Says>
  </>
};

const captureSays: Record<World, ReactNode> = {
  react: <Says>On pointerdown the
    handle <Mdn path="Web/API/Element/setPointerCapture">captures its pointer</Mdn> and measures
    the table once: pixels per share. Each move converts the whole drag since the grab into shares and trades it
    from the widths the grab began with, so a drag that runs a neighbor into its floor and comes back ends where it
    started. Each press is matched to its pointer by the pointer’s id, so the first pointer on a handle owns the
    resize until it lifts: a second finger’s press is turned away, and only the owner’s moves and release count.
    Two things end a resize without a release. A column move that takes the held header out of the page loses the
    capture, so the next press on the table takes the resize over. A move with no button pressed ends it too, which
    covers a mouse let go where the handle couldn’t hear it.</Says>,
  vanilla: <Says>A press wakes the ledger, <Mdn path="Web/API/Element/setPointerCapture">captures
    the pointer</Mdn> and measures the table once: pixels per share. Each move converts the whole drag since the
    grab into shares and trades it from the widths the grab began with, so a drag that runs a neighbor into its
    floor and comes back ends where it started. Each press is matched to its pointer by the pointer’s id, so the
    first pointer on a handle owns the resize until it lifts: a second finger’s press is turned away, and only the
    owner’s moves and release count. A column move may take the held header out of the page for a moment. If the
    browser drops the capture then, the handle hears it go and ends the resize. A move with no button pressed ends
    a resize too, which covers a mouse let go where the handle couldn’t hear it.</Says>
};

const GripWords: FC = () =>
  <Snippet label="TS" lines={[
    ...carve.unit(sharesSource, 'const grippedAt'), lines.blank,
    ...carve.unit(sharesSource, 'const sought ='), lines.blank,
    ...carve.unit(stateSource, 'const gripFor'), lines.blank,
    ...carve.unit(stateSource, 'const heldByAnother'), lines.blank,
    ...carve.unit(stateSource, 'const grip ='), lines.blank,
    ...carve.unit(stateSource, 'const gripOf'), lines.blank,
    ...carve.unit(stateSource, 'const dragHandle'),
    lines.aside('// both worlds seed the grip and fold the moves in the same store')
  ]}/>;

const captureCodes: Record<World, ReactNode> = {
  react: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(resizeSource, 'onPointerDown={(event'), lines.blank,
      ...carve.unit(resizeSource, 'const followed'), lines.blank,
      ...carve.unit(lostHoldSource, 'const takeOver')
    ]}/>
    <GripWords/>
  </Codes>,
  vanilla: <Codes>
    <Snippet label="TS" lines={[
      ...carve.unit(frameHandle, "handle.addEventListener('pointerdown'"), lines.blank,
      ...carve.unit(frameHandle, "handle.addEventListener('pointermove'")
    ]}/>
    <GripWords/>
  </Codes>
};

const gestureCodes: Record<World, ReactNode> = {
  react: <Codes>
    <Snippet label="TS" lines={[
      ...carve.between(resizeSource, 'onPointerDown={(event', 'event.stopPropagation();'),
      lines.aside('// …the press measures; the bubbling stops here'), lines.blank,
      ...carve.unit(modifiersSource, 'export type Modifiers'), lines.blank,
      ...carve.unit(modifiersSource, 'const leftToTheBrowser'), lines.blank,
      ...carve.unit(sharesSource, 'type ArrowPress'), lines.blank,
      ...carve.unit(sharesSource, 'const resizeArrows'), lines.blank,
      ...carve.between(resizeSource, 'onKeyDown={shares.resizeArrows(traded)}', 'onKeyDown={shares.resizeArrows(traded)}'),
      lines.aside('// the column drag above never gets the press')
    ]}/>
  </Codes>,
  vanilla: <Codes>
    <Snippet label="TS" lines={[
      ...carve.between(frameHandle, "handle.addEventListener('pointerdown', event => {", 'event.stopPropagation();'),
      lines.aside('// …the press measures; the bubbling stops here'), lines.blank,
      ...carve.unit(modifiersSource, 'export type Modifiers'), lines.blank,
      ...carve.unit(modifiersSource, 'const leftToTheBrowser'), lines.blank,
      ...carve.unit(sharesSource, 'type ArrowPress'), lines.blank,
      ...carve.unit(sharesSource, 'const resizeArrows'), lines.blank,
      ...carve.unit(frameHandle, "handle.addEventListener('keydown'"),
      lines.aside('// the column drag above never gets the press')
    ]}/>
  </Codes>
};

const WidenSteps: FC = () => {
  const {world} = useControls();
  return <StepsOneAtATime>
    <Tell>The ledger is the table’s record of each column’s share of the width.</Tell>
    <TheImplementation/>
    <Tell>I could resize with absolute pixel widths, but one drag would break the
      table’s guarantee to fill its container. So widths are shares of a hundred, measured from the rendered headers
      at the first touch, and every resize is a trade
      between neighbors: whatever one column gains, the next gives, and the sum cannot
      change.</Tell>
    <Tell>The header cell lets each control find its own edge, and pads for whatever it holds,
      so the handle sits at the boundary without a box to arrange it. The handle captures its pointer and measures the
      table once, pixels per share. A press on the handle would bubble, which means the browser passes it on to the
      header around it, and the header would start a column drag. So the handle stops the press there, and a
      boundary drag never becomes a column drag. Arrow keys on a focused handle make the same trade, one fixed step
      per arrow. The handle stops those keys from bubbling too, so the header’s own arrow keys never move the
      column.</Tell>
    <Steps>
      <Step>
        <StepHeading title="Keep the widths as a zero-sum ledger"/>
        <Words>
          <Want>Absolute pixel widths break the guarantee that the table fills its container: resize one column and the
            table grows, wraps, or leaves a gap behind.</Want>
          <Says>Widths should be <Term word="share">shares</Term> of a hundred, created by
            measuring the rendered headers when a handle is first pressed or focused; until then, the style sheet owns
            the widths and no ledger exists.</Says>
        </Words>
        <Reveal>
          <Says>Pixel widths are the first record you reach for, and every entry in it is wrong as soon as the window
            changes size: nothing keeps the sum equal to the width.</Says>
          <Says>After a trade the header wears <code className="monospaced">shared</code>. A shared class, on this site,
            is a look that lives in the site’s shared style sheet and that an element wears by
            name; <code className="monospaced">shared</code> is not one of those. It
            is a class of the table’s own style sheet.</Says>
          <Says>It makes the rule that reads the header’s share match that header. The table itself
            wears <code className="monospaced">apportioned</code>, a class it has from
            the start; under it a cell clips its text to its column, and a header that
            wears <code className="monospaced">shared</code> takes its
            width from its share. The header’s share is written as a custom
            property, <code className="monospaced">--share</code>, one of
            the <WhatACustomPropertyIs/>.</Says>
          <Says>In <code className="monospaced">still-table.css</code>, the sheet the table has worn
            since <DemoLink to={tableParts.addressOf('the-still-table')}>part {tableParts.told('the-still-table').ordinal}</DemoLink>,
            three declarations in the table’s rule size it: a width, a minimum width and a table
            layout. <code className="monospaced">width: 100%</code> fills its container.
            Fixed <Mdn path="Web/CSS/table-layout">table layout</Mdn> holds each column at its declared share of
            whatever width the table has.</Says>
          <Says>The minimum width is in rem. A rem is the text size of the root element, html, which this site sets to
            62.5% of the browser’s default, 10px when that default is the usual 16px.
            So <code className="monospaced">min-width: 60.6rem</code> is 606px, and that minimum keeps the
            width on a narrower page, so the container scrolls sideways.</Says>
          <Says>Since <DemoLink to={tableTutorials.addressOf('row')}>part {tableTutorials.ordinalOf('row')}</DemoLink> each
            row starts with a grip, and the grip takes room in the lookback column. So
            in <code className="monospaced">still-table.css</code>, when the table holds a grip, the minimum grows by the
            grip’s room divided by lookback’s share, which keeps the column’s words as wide as they were before the grip
            came. When the pointer is coarse, CSS’s word for a finger on a touchscreen, the grip’s room is a fingertip
            wide, and the minimum grows with it.</Says>
          <Says>This part’s table also wears the class <code className="monospaced">widened-columns</code>, and that
            class’s own sheet gives every other column a width of its own and leaves lookback the rest. At a desk each
            column opens wider than its name and its controls need, lookback takes the rest, and the table is never
            narrower than those widths together, so in a narrow window it scrolls sideways. A name always opens whole,
            and so does a five-digit price. A price is not measured, so a longer one would open cut short, and the
            handle makes room for it. Under a finger the same sheet gives those columns shares
            instead, and holds the table at least 91.5rem wide.</Says>
          {ledgerCodes[world]}
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Let each control find the cell’s edge"/>
        <Words>
          <Want>A header cell holds a title, sometimes a menu, sometimes a handle; the controls must sit at the cell’s
            end edge, and a table cell cannot become a grid without ceasing to be a table cell.</Want>
          <Says>No box arranges them. The cell holds its title in a span that cuts it on one line, and
            each control places itself: <code
            className="monospaced"><Mdn path="Web/CSS/position">position</Mdn>: absolute</code> against
            the cell’s end edge, with the cell reserving the room in its own padding.</Says>
        </Words>
        <Reveal>
          <Says>You reach for a wrapper: a div inside the cell that becomes a grid and deals every
            piece of furniture a track. It works, and it costs a generic element whose only job is
            to arrange three children, plus an id to hang the column’s name on, because the title
            is no longer a child of the cell.</Says>
          <Says>So the cell holds a title, a menu where the page writes one, a handle, and
            nothing else. Each control pins itself to the end edge, and
            a <Mdn path="Web/CSS/:has"><code className="monospaced">:has()</code></Mdn> rule on the
            cell pads for what it holds: more room when a menu is present, less when only the
            handle is. Under a mouse the name and the controls share one line. Under a finger the controls take
            a line of their own under the name. It has a cost: the padding and the controls’ offsets are numbers that
            must agree, and they sit in two style sheets: the table’s for the padding and the handle’s width, and the
            header’s for the sort button’s offset.
            The column names itself with <code className="monospaced">aria-label</code>, since the cell’s own text would
            take in its buttons’ names too.</Says>
          <Codes>
            {edgeMarkup[world]}
            <Snippet label="CSS" lines={
              carve.unit(baseCss,
                '@media (pointer: fine) {\n  .fancy-table .header-cell:has(.menu-toggle):has(.resize-handle) {')
            }/>
          </Codes>
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="A handle that is a button"/>
        <Words>
          <Want>The handle must be reachable for everyone: a real control at the column’s edge, not a styled sliver that
            takes no focus and has no name.</Want>
          <Says>The handle should be a
            native <Mdn path="Web/HTML/Element/button">button</Mdn>: focus, announcement, and
            activation for free, <Mdn path="Web/Accessibility/ARIA">ARIA</Mdn>’s own first rule.
            What remains to decide is where it lives and what it paints as its hit area.</Says>
        </Words>
        <Reveal>
          {handleSays[world]}
          <Says>The handle’s look is shared
            classes. <code className="monospaced">borderless</code> and <code className="monospaced">unfilled</code> take off the
            browser’s button chrome. <code className="monospaced">held-bar-after</code> paints the line: faded leather,
            a tan, while a pointer presses a handle or rests on one that has no focus, and faded mint, a pale green,
            while the handle has focus and nothing presses it. <code className="monospaced">focus-ringed</code> draws the site’s
            ring when the keyboard reaches it.</Says>
          <Codes>
            {handleMarkup[world]}
            <SpokenLabel/>
            <Snippet label="CSS" lines={[
              ...carve.unit(baseCss, '.resize-handle {'), lines.blank,
              ...carve.unit(baseCss, '@media (pointer: fine) {\n  .resize-handle {'), lines.blank,
              ...carve.unit(surfaceCss, '.borderless {'), lines.blank,
              ...carve.unit(surfaceCss, '.unfilled {'), lines.blank,
              ...carve.unit(surfaceCss, '.held-bar-after {'), lines.blank,
              ...carve.unit(surfaceCss, '.focus-ringed {')
            ]}/>
          </Codes>
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Trade, never take"/>
        <Words>
          <Want>Dragging one boundary must not change the table’s total width, and it must not starve a column down to
            nothing.</Want>
          <Says>Every resize should be a trade between neighbors. If a trade is the only move
            that exists, the total is safe by construction.</Says>
        </Words>
        <Reveal>
          <Says>Whatever one column gains, the next gives, clamped so neither side drops below its
            floor. A column’s floor is the wider of two things: the room its header’s controls need, and its name with
            the cell’s padding. It is never less than the slimmest share, 5% of the table.
          </Says>
          <Codes>
            <Snippet label="TS" lines={[
              ...carve.unit(sharesSource, 'const SLIMMEST'), lines.blank,
              ...carve.unit(sharesSource, 'const floorShare'), lines.blank,
              ...carve.unit(sharesSource, 'const floorOf'), lines.blank,
              ...carve.unit(sharesSource, 'const traded')
            ]}/>
          </Codes>
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Capture the pointer, measure once"/>
        <Words>
          <Want>Pointer positions arrive in pixels while the ledger holds shares. <WhatTheDomIs/> Asking it for
            the table’s width on every move forces a layout each time, since every move changes a width.</Want>
          <Says>Capture on the handle and measure the table once: pixels per share, the resize’s
            own <Term word="survey">survey</Term>. A capture lasts while the handle stays in the page. The
            details below say what happens when a column move takes it out.</Says>
        </Words>
        <Reveal>
          {captureSays[world]}
          {captureCodes[world]}
        </Reveal>
      </Step>
      <Step>
        <StepHeading title="Two gestures, one header"/>
        <Words>
          <Want>The handle lives inside a draggable header, so pressing it would lift the whole column into a
            drag.</Want>
          <Says>The handle should <Mdn path="Web/API/Event/stopPropagation">stop its press from bubbling</Mdn> up to
            the header, and arrow keys on the handle should make the same trade as a drag, a fixed step per arrow. It
            should stop those keys there as well, because the header handles arrow keys by moving the column.</Says>
        </Words>
        <Reveal>
          {gestureCodes[world]}
        </Reveal>
      </Step>
    </Steps>
  </StepsOneAtATime>;
};

export const ResizeRecipe: FC = () => <section aria-label={buildRegion.named(tableTutorials.nameOf('resize'))} className="build-steps">
  <WidenSteps/>
</section>;
