import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import handleSource from '@components/DragSortableTable/ResizeHandle/ResizeHandle.tsx?sample';

export const ResizeHandlePiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.between(handleSource, 'export const ResizeHandle', 'onLostPointerCapture={release}/>;\n};')
  ]}/></code></pre>
  <PieceNote when={'Drawn once for each header. The listeners run on focus, press, move, release and key, and the ' +
    'check runs each time the columns change places.'}>The
    handle, <code
      className="monospaced">ResizeHandle</code>. It is a button, so it takes the focus and has a name. Its callback
    ref, <code
      className="monospaced">keepResizeButton</code>, keeps the button for the check below and measures the handle’s
    width the way the other parts do. Safari’s
    Tab key passes over a button that has no tabindex, so the handle writes one. On focus it turns the sizes in the
    measures store into shares, so the arrow keys have shares to trade. <code
      className="monospaced">complete</code> holds the sizes until every header has reported its
    own, so no shares are made from part of a table. On <code className="monospaced">pointerdown</code> it stops the
    press from reaching the header, which would lift the column, then keeps the pointer with <code
      className="monospaced">setPointerCapture</code>, takes the shares, and records the grip. While it is held,
    each move dispatches <code className="monospaced">handleDragged</code>. Letting go, a cancelled pointer and a
    lost capture all end the resize the same way, and so does a move with no button down, which means the button
    came up where the handle could not hear it. When a column moves while its handle is held, React moves the
    header, and the browser may never tell the handle that the move took its pointer. So once the move is drawn, the
    held handle asks whether it still has the pointer, and ends the resize if it does not. That check, <code
      className="monospaced">releaseLostHold</code>, is an effect event, made with React’s <code
      className="monospaced">useEffectEvent</code>. It reads the latest store and dispatch each time it runs, and
    neither one makes it run. The effect runs it when the columns change places. The order is a new list on every
    render, so the effect watches <code className="monospaced">columnsInPlace</code>, the column names joined into
    one string, which changes only when the columns move. Every dispatch goes to
    the table’s own store.</PieceNote>
</li>;
