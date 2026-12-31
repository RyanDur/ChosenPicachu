import {FC} from 'react';
import {carve, Line, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableParts} from '../../partPages';
import frameHtml from '../../builds/ArrangedColumnsTable/vanilla/arranged-columns-table.html?sample';

const oneLevelIn = (nested: readonly Line[]): Line[] => nested.map(line => ({...line, text: `    ${line.text}`}));

export const MarkupListing: FC = () => <AnnotatedListing heading={listingHeadings.markup}>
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
