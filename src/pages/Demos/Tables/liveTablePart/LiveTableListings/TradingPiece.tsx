import {FC} from 'react';
import {carve, lines} from '@components/samples';
import {InkedLines} from '@components/samples/InkedLines';
import {PieceNote} from '@pages/Demos/tutorial/AnnotatedListing';
import tradingSource from '@components/market/Trading/Trading.tsx?sample';
import useExchangeSource from '@components/market/Trading/useExchange.ts?sample';
import {Term} from '../../Term';

export const TradingPiece: FC = () => <li className="piece muted-rule-above">
  <pre className="snippet listing"><code><InkedLines label="TS" lines={[
    ...carve.unit(useExchangeSource, 'export type TradingNeeds ='), lines.blank,
    ...carve.unit(tradingSource, 'type TradingProps ='), lines.blank,
    ...carve.unit(tradingSource, 'export const Trading:')
  ]}/></code></pre>
  <PieceNote when="Runs when the page arrives, and again each time the state changes.">How React follows the
    store. <code className="monospaced">Trading</code> is a <Term word="provider">provider</Term>. It gets the store
    from <code className="monospaced">useExchange</code>, a <Term word="hook">hook</Term> that builds it once, with
    the exchange as its middleware. The page hands <code className="monospaced">Trading</code> its <code
    className="monospaced">needs</code>, and <code className="monospaced">Trading</code> hands them on to the hook:
    the addresses of the live feed and of the past trades, the product to follow, the browser’s calls for the next
    paint, a function that gives the time on the reader’s clock, and a function that tells the reader about trouble.
    The hook asks for the feed once React has taken over the page that was built ahead of time. A trade that
    arrived any sooner would make React start that first draw again. <code
    className="monospaced">useSyncExternalStore</code> is React’s own hook for
    reading a store kept outside React. It subscribes to the store, and draws <code
    className="monospaced">Trading</code> again each time the state changes. Its last argument is the state React
    draws from when the site is built into HTML, before any trade has arrived, and again in the browser while React
    takes that page over. The provider passes the state and
    the dispatch to every component inside it. The same code builds the vanilla build’s store. Only what subscribes
    to it differs.</PieceNote>
</li>;
