import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {ClassGloss} from '@pages/Demos/Accordions';
import {PartLink as ZIndexPartLink} from '@pages/Demos/ZIndex/partLinks';
import stillTableSource from '../../builds/StillTable/StillTable.tsx?sample';
import useNumberCellsSource from '../../builds/StillTable/useNumberCells.ts?sample';
import surfaceCss from '../../../../../styles/surface.css?sample';

const eachMeasureInJsx = '{/* … one for each measure */}';

export const ReactMarkupListing: FC = () => <AnnotatedListing heading="React · under each piece, what it means and when it runs">
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.elided(carve.elided(carve.withoutImports(stillTableSource),
      'className="buys ', '</tr>', eachMeasureInJsx),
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
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.withoutImports(useNumberCellsSource)}/></code></pre>
    <PieceNote when="Runs for each number, each time the table is drawn."><code
      className="monospaced">cellFor</code> gives each td its classes, its place in the Tab order and what it does
      when pressed. <code className="monospaced">tabIndex</code> is 0 on one number and -1 on the rest, so Tab stops
      once among the numbers, and a script can move the focus to any of them. The 0 is on the pressed number, or on
      the first one before any press. A click presses a number, and so do Enter, Space and the arrow keys. The press
      puts the number in the address, and the line under the table is written from
      there. <code className="monospaced">ringed</code> draws the mark around it.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.unit(surfaceCss, '.ruled-heading {'), lines.blank, ...carve.unit(surfaceCss, '.ruled-cell {')
    ]}/></code></pre>
    <PieceNote when="Applied by the browser."><ClassGloss/> Every header cell wears <code
      className="monospaced">header-cell</code> and <code className="monospaced">cell</code>, which say what it is,
      then <code className="monospaced">ruled-heading</code>, which draws the rule after it and the bar below it. The
      cell that names a row wears <code className="monospaced">row-header</code> and each number <code
      className="monospaced">numbers-lined-up</code>, then both <code className="monospaced">cell</code> and <code
      className="monospaced">ruled-cell</code>, which draws a rule after the cell and one below it. <code
      className="monospaced">numbers-lined-up</code> sets a number, and its column’s name, against the end of the
      column.</PieceNote>
  </li>
</AnnotatedListing>;
