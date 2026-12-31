import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import sharesSource from '@components/DragSortableTable/model/shares.ts?sample';
import looksSource from '@components/DragSortableTable/model/looks.ts?sample';
import columnSource from '@components/DragSortableTable/Column.tsx?sample';

export const HeaderSharePiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(looksSource, 'const headerNeeds = '), lines.blank,
    ...carve.between(columnSource, 'style={looks.share', 'style={looks.share'), lines.blank,
    ...carve.unit(looksSource, 'const share = '), lines.blank,
    ...carve.unit(sharesSource, 'const width = ')
  ]}/></code></pre>
  <PieceNote when="Runs each time the header is drawn.">How a share reaches the page. Once a header has a share it
    gets the class <code className="monospaced">shared</code>, and the share goes onto it as <code
    className="monospaced">--share</code>, written as a percentage. That is a custom property: a value set by name
    on an element and read back in the style sheet. The script sets no width. Before the first measurement there is
    no share, so the header has neither and the style sheet’s own width stands.</PieceNote>
</li>;
