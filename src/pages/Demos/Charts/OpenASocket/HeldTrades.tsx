import {FC} from 'react';
import {tableParts} from '@pages/Demos/Tables';
import {DemoLink} from '@pages/Demos/DemoLink';
import {carve, lines, Snippet} from '../../Recipe';
import marketSliceSource from '@pages/Demos/Market/marketSlice.ts?sample';
import liveTradesSource from '@pages/Demos/Market/live-trades.ts?sample';
import {heldTradesHeadingId} from './heldTradesHeading';

const liveTableAt = tableParts.addressOf('the-live-table-and-the-store');

export const HeldTrades: FC = () => <section aria-labelledby={heldTradesHeadingId} className="exhibit-telling">
  <h3 id={heldTradesHeadingId} className="sub-title bold">Hold the trades, and hand them to the store in batches</h3>
  <p className="paragraph">The trades that pass the checks reach the store, the one place the page keeps the
    market’s state, in batches: one each time the browser paints, one every 1,500 trades while the tab is hidden, and
    one with whatever is left when the feed closes.</p>
  <p className="paragraph">The <code className="monospaced">cap</code> in the code below is that limit of 1,500
    trades. The same store holds the last hour for <DemoLink to={liveTableAt}>the Tables tab’s live table</DemoLink>,
    and it keeps the last delivery.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(liveTradesSource, 'export const liveTrades'), lines.blank,
    ...carve.between(marketSliceSource, "case 'tradesArrived'", '[...trades.streamed, ...action.trades]);')
  ]}/>
</section>;
