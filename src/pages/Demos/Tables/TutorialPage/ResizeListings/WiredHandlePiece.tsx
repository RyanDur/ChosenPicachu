import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import frameResizeHandleSource from '../../frame/vanilla/tableBehavior/resizeHandle.ts?sample';

export const WiredHandlePiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(frameResizeHandleSource, 'const resizing = '), lines.blank,
    ...carve.unit(frameResizeHandleSource, 'export const resizeHandle = ')
  ]}/></code></pre>
  <PieceNote when="resizing runs once for each handle, when the page’s script starts.">Wires each handle. <code
    className="monospaced">resizeHandle</code> finds the handle’s header and the column it names. <code
    className="monospaced">resizing</code> gives the handle its listeners: measure on <code
    className="monospaced">focus</code>, so the arrow keys have shares to trade, grip on <code
    className="monospaced">pointerdown</code>, trade on each move while it is held, and end on release, key up
    or <code className="monospaced">blur</code>. <code className="monospaced">stopPropagation</code> keeps the press
    from reaching the header, which would lift the column, and <code
    className="monospaced">setPointerCapture</code> keeps the pointer with the handle wherever it goes. A move with
    no button down ends the resize too: the button came up where the handle could not hear it. Each listener
    dispatches to the table’s own store, and when that gives a new report the script writes it to the
    page.</PieceNote>
</li>;
