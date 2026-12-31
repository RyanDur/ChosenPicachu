import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {AnnotatedListing, PieceNote, listingHeadings} from '@pages/Demos/tutorial/AnnotatedListing';
import surfaceCss from '../../../../../styles/surface.css?sample';

export const StyleSheetListing: FC = () => <AnnotatedListing heading={listingHeadings.styleSheet}>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="CSS" lines={[
      ...carve.between(surfaceCss, "  [data-ticked='up'] {", 'inset 0 calc(-1 * (var(--hairline-x-2)'),
      lines.plain('}')
    ]}/></code></pre>
    <PieceNote when="Never changes.">A number the newest trades raised is tinted green, with a line above it. One they
      lowered is tinted orange, with a line below it, so the direction does not rest on color alone.</PieceNote>
  </li>
</AnnotatedListing>;
