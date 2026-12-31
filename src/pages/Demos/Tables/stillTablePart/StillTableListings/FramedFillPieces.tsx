import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import framedFillSource from '../../builds/StillTable/vanilla/framedFill.ts?sample';

export const FramedFillPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const show =')}/></code></pre>
    <PieceNote when={'Runs when the market answers or refuses, when the page first sends the reader’s choices, and '
      + 'again at each change of widths and each press of “show other numbers”.'}>The one place that writes the table:
      the rows, <code className="monospaced">aria-busy</code> and the line under it, all from the numbers being
      shown.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const stand =')}/></code></pre>
    <PieceNote when="Runs once, when the frame loads.">It keeps the market’s answer and the reader’s choice of
      numbers in one store, and shows the table again whenever either changes.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(framedFillSource, 'const obey =')}/></code></pre>
    <PieceNote when="Runs when the page first sends the reader’s choices, and again at each change.">It acts on the
      page’s message: it puts the sizing class on the table or takes it off, hands the chosen numbers to the store,
      then tells the page it has done so, so the page can show the table.</PieceNote>
  </li>
</>;
