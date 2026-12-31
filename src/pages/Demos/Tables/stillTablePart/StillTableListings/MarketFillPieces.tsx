import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import marketFillSource from '../../builds/StillTable/vanilla/marketFill.ts?sample';

export const MarketFillPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(marketFillSource, 'const write =')}/></code></pre>
    <PieceNote when="Runs whenever the table is shown.">Each row’s cells take their numbers as text.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(marketFillSource, 'const ask =')}/></code></pre>
    <PieceNote when="Runs once, when the frame loads.">It sends the request, then hands on the rows when they
      arrive, or the refusal when the call fails.</PieceNote>
  </li>
</>;
