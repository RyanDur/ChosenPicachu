import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import pointerLiftSource from '@components/DragSortableTable/model/pointerLift.ts?sample';

export const LiftPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(pointerLiftSource, 'const claim = '), lines.blank,
    ...carve.unit(pointerLiftSource, 'const pointerIn = '), lines.blank,
    ...carve.unit(pointerLiftSource, 'const column = (')
  ]}/></code></pre>
  <PieceNote when="Runs once for each drag, on pointerdown.">The lift. It runs when the pointer goes down on a
    header. The first and the last column are anchored, so for those it leaves at once. <code
    className="monospaced">setPointerCapture</code> tells the browser to keep sending this header the pointer’s
    moves, wherever the pointer goes. Then it takes the survey, the one set of measurements the drag works
    from, and notes where the header stood and where the pointer was.</PieceNote>
</li>;
