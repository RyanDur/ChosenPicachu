import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import pressedCellsSource from '../../builds/StillTable/vanilla/pressedCells.ts?sample';

export const PressedCellsPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(pressedCellsSource, 'const mark ='), lines.blank,
    ...carve.unit(pressedCellsSource, 'const listen =')
  ]}/></code></pre>
  <PieceNote when="Listens from when the frame loads, and moves the mark whenever the table is shown.">A click
    presses a number, and so do Enter, Space and the arrow keys. <code className="monospaced">mark</code> then gives
    that cell the 0 and the class, and takes them from the others.</PieceNote>
</li>;
