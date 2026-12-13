import {FC} from 'react';
import {useControls} from '../Controls';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {TableSnapshot} from './Builds/StillTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource, UntilTheFrameStands} from './Frame';
import {TradePath, TradePathBeforeTheFirstTrade} from './Recipe';
import {dials} from '../ReaderSettings';

const theTableIsMarked = 'The table · a number the newest trade raised is green, and one it lowered is orange';

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshot>;

export const LiveTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <>
    <TradePath/>
    <p className="caption uppercase muted-ink">{theTableIsMarked}</p>
    <ReactLiveTable/>
  </>,
  vanilla: () => <TableFrameSource value={liveTableFrame}>
    <TableFrame><UntilTheFrameStands>
      <TradePathBeforeTheFirstTrade/>
      <p className="caption uppercase muted-ink">{theTableIsMarked}</p>
      <LiveTable/>
    </UntilTheFrameStands></TableFrame>
  </TableFrameSource>
});
