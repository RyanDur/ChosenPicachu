import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import gripNameSource from '@components/DragSortableTable/model/grip.ts?sample';
import rowGripSource from '@components/DragSortableTable/RowHeader/RowGrip/RowGrip.tsx?sample';

export const RowGripPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(gripNameSource, 'const label = '), lines.blank,
    ...carve.between(rowGripSource, 'export const RowGrip', '</button>;')
  ]}/></code></pre>
  <PieceNote when="Runs each time the row is drawn.">The grip, <code className="monospaced">RowGrip</code>. It is a
    button, so it takes the keyboard’s focus and a screen reader says its name. Safari’s Tab key passes over a
    button that has no tabindex, so the grip writes one. The name comes from <code
    className="monospaced">grip.label</code> and gives the row’s place: “move row 1”. <code
    className="monospaced">useHydration</code> says whether the page’s script is running yet, and until it is the
    button is disabled. The picture inside is hidden from screen readers with <code
    className="monospaced">aria-hidden</code>, since the name already says what the button does.</PieceNote>
</li>;
