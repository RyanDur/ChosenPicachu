import {FC} from 'react';
import {lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';

export const SizedStyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS"
      lines={['.still-table {', '  .fancy-table {', '    width: 100%;', '  }', '}'].map(lines.plain)}/></code></pre>
    <PieceNote when="Never changes.">This is not the site’s code. It is what we would have without the layout rule and
      the widths: the browser sizes each column from what is in it, and each new set of numbers moves the
      columns.</PieceNote>
  </li>
</AnnotatedListing>;
