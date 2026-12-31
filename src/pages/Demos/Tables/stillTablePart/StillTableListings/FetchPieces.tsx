import {FC} from 'react';
import {carve} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import recentTradesSource from '@components/market/recentTrades.ts?sample';
import tradeTotalsSource from '@components/market/lookbacks/tradeTotals.ts?sample';

export const FetchPieces: FC = () => <>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(recentTradesSource, 'const load =')}/></code></pre>
    <PieceNote when="Runs once, when the page loads.">One request to the exchange for its last thousand trades. The
      answer is checked against the shape we expect, and each row becomes a trade.</PieceNote>
  </li>
  <li className="piece muted-rule-above">
    <pre className="snippet listing"><code><InkedLines label="TS" lines={carve.unit(tradeTotalsSource, 'const perLookback =')}/></code></pre>
    <PieceNote when="Runs once, when the answer arrives.">Each lookback counts the trades inside it, measured back from
      the newest one, and adds up the buys, sells, volume, vwap and change.</PieceNote>
  </li>
</>;
