import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import frameHtml from '../../builds/ArrangedRowsTable/vanilla/arranged-rows-table.html?sample';

export const MarkupListing: FC = () => <AnnotatedListing heading={listingHeadings.markup}>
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
