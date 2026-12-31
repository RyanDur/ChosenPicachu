import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import travelSource from '@components/DragSortableTable/model/travel.ts?sample';
import arrowsSource from '@components/DragSortableTable/model/arrows.ts?sample';
import columnGripSource from '../../frame/vanilla/tableMoves/columnGrip.ts?sample';

export const WiredHeaderPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(columnGripSource, 'const gripping = ('), lines.blank,
    ...carve.unit(columnGripSource, 'const wire = ('), lines.blank,
    ...carve.unit(travelSource, 'const pointer = ('), lines.blank,
    ...carve.unit(arrowsSource, 'const nudgedColumn = ('), lines.blank,
    ...carve.unit(arrowsSource, 'const column: Arrows')
  ]}/></code></pre>
  <PieceNote when="Runs once, when the frame loads. Its listeners run on pointerdown, on each move while held, on an arrow key and when a slide ends.">Every
    header in the table’s head, each given its listeners when the frame loads: pointerdown, keydown and
    animationend, which tells the table’s store that a slide has ended, and the four the carry adds, which act only
    while a pointer drags it. The anchored first and last lose only their class and
    their place in the Tab order. On pointerdown the header runs the lift above. <code
    className="monospaced">carry.follow</code> passes each move of the held pointer to <code
    className="monospaced">move</code> below, and ends the drag when the pointer is let go. Each move takes the
    pointer’s capture again, and once more just after it, because a cell that moves in the page loses the capture it
    held. A lost capture is read as one more move, so the drag ends only when the button is up. An arrow key walks
    the column one place, through <code className="monospaced">arrows.column</code>. Its keydown claims only the
    left and right arrows, with preventDefault, so the page does not scroll and every other key keeps its use. An
    anchored column does not walk, a walk stops short of the anchors, and the column and the one it passes both
    slide into their new seats.</PieceNote>
</li>;
