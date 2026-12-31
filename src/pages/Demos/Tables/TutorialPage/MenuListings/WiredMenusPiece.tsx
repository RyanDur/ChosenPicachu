import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import {tableTutorials} from '../../partPages';
import frameMenusSource from '../../frame/vanilla/tableBehavior/sortMenus.ts?sample';

const rowPart = tableTutorials.ordinalOf('row');

export const WiredMenusPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(frameMenusSource, 'const choose = ('), lines.blank,
    ...carve.unit(frameMenusSource, 'const choosing = ('), lines.blank,
    ...carve.unit(frameMenusSource, 'const keepsColumnStill = ('), lines.blank,
    ...carve.unit(frameMenusSource, 'const wire = (')
  ]}/></code></pre>
  <PieceNote when={'wire runs once for each menu, when the page’s script starts. choose runs each time the trader ' +
    'chooses.'}>Wires each menu. <code className="monospaced">wire</code> finds the header the menu is in and gives
    each of its three buttons a click listener. <code className="monospaced">choosing</code> reads the button’s
    value, turns it into a choice, and <code className="monospaced">choose</code> sends <code
      className="monospaced">sorted</code> from the table element, a custom event like part {rowPart}’s <code
      className="monospaced">row-moved</code>, then records the choice in the table’s own store for the report. The
    header is also what the trader drags, so <code className="monospaced">keepsColumnStill</code> stops <code
      className="monospaced">pointerdown</code> on the menu and its button from reaching it. The menu needs no
    listener to open, or to close on a press elsewhere or the Escape key: the browser does that. A frame can’t hear
    Back and Forward, since they move the page and not the frame. So the page tells the frame, and <code
      className="monospaced">framedMenus</code> closes the open menu.</PieceNote>
</li>;
