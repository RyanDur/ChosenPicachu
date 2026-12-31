import {FC} from 'react';
import {PartLink} from '@pages/Demos/ZIndex/partLinks';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import frameHtml from '../../builds/OrderedRowsTable/vanilla/ordered-rows-table.html?sample';

export const MarkupListing: FC = () => <AnnotatedListing heading={listingHeadings.markup}>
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
