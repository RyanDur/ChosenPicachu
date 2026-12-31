import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {ClassGloss} from '@pages/Demos/Accordions';
import stillHtml from '../../builds/StillTable/vanilla/still-table.html?sample';
import {tableParts} from '../../partPages';

const livePart = tableParts.overviewOf('the-live-table-and-the-store').ordinal;
const eachMeasureInHtml = '<!-- … one for each measure -->';

export const VanillaMarkupListing: FC = () => <AnnotatedListing heading={listingHeadings.markup}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.between(stillHtml, '<section aria-label', '<caption')}/>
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
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={carve.elided(carve.between(stillHtml, '<thead>', '</thead>'),
      'class="buys ', '</tr>', eachMeasureInHtml)}/></code></pre>
    <PieceNote when="Never changes.">The head: one header cell for each column. <code
      className="monospaced">scope="col"</code> says the header names every cell under it, so a screen reader can say
      “trades” with each number in that column. The class <code className="monospaced">lookback</code> or <code
      className="monospaced">trades</code> names the column for the style sheet that sets its width. <code
      className="monospaced">numbers-lined-up</code>, on each number and on the header above it, sets them against
      the end of their column. <code
      className="monospaced">ruled-heading</code> draws the rule after the cell and the bar below it.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="HTML" lines={[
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
</AnnotatedListing>;
