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
  <p className="paragraph">The trades that pass the checks don’t go to the store one at a time.</p>
  <p className="paragraph">The trades reach the store in batches: one each time the browser paints, one every 1,500
    trades while the tab is hidden, and one with whatever is left when the feed closes. The same store holds the last
    hour for <DemoLink to={liveTableAt}>the Tables tab’s live table</DemoLink>. The store also keeps the last
    delivery. The React world’s path above the live table names this store’s last delivery. The vanilla frame keeps
    its own.</p>
  <Snippet label="TS" lines={[
    ...carve.unit(liveTradesSource, 'export const liveTrades'), lines.blank,
    ...carve.between(marketSliceSource, "case 'tradesArrived'", '[...trades.streamed, ...action.trades]);')
  ]}/>
</section>;
