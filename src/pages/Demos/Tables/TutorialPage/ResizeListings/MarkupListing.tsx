import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import frameHtml from '../../builds/WidenedColumnsTable/vanilla/widened-columns-table.html?sample';

export const MarkupListing: FC = () => <AnnotatedListing heading={listingHeadings.markup}>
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
