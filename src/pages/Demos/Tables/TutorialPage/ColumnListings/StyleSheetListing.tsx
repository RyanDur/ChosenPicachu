import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import sortableTableCss from '@components/DragSortableTable/SortableTable.css?sample';

export const StyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(sortableTableCss, '.sortable {', '}'), lines.blank,
      ...carve.between(sortableTableCss, '.grabbable {', 'cursor: grabbing;'), lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes.">How a header that can be carried looks and behaves. The table’s <code
      className="monospaced">user-select: none</code> stops the drag from selecting text, before any script runs. The
      script gives each header that can move the class <code className="monospaced">grabbable</code>, which
      brings <code className="monospaced">touch-action: none</code>, so a finger’s drag doesn’t scroll or zoom, and
      the cursors: an open hand over the header and a closed one while it is pressed.</PieceNote>
  </li>
</AnnotatedListing>;
