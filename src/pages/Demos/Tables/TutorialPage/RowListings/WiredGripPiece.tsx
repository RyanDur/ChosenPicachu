import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import frameRowGripSource from '../../frame/vanilla/tableMoves/rowGrip.ts?sample';
import {gripNote} from './gripNote';

export const WiredGripPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(frameRowGripSource, 'const gripping = ('), lines.blank,
    ...carve.unit(frameRowGripSource, 'const wire = (')
  ]}/></code></pre>
  <PieceNote when="wire runs once, when the page’s script starts, and gripping once for each grip.">Wires each
    grip. <code
    className="monospaced">wire</code> goes through the rows, each under its name, and finds the grip in
    each. <code className="monospaced">gripping</code> gives the grip its listeners: the lift on pointerdown, the
    follow while it is held, and the arrow keys, which move the row one place
    through <code className="monospaced">rowMoves.walkTo</code>. When the row’s slide ends, its header cell tells
    the table’s store. <code
    className="monospaced">pointerLift.row</code> and <code className="monospaced">arrows.row</code> are the same
    functions the React build uses, imported from the table’s model. {gripNote}</PieceNote>
</li>;
