import {FC} from 'react';
import {useControls} from '../Controls';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {TableSnapshot} from './Builds/StillTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {LiveTableCaption, TradePathBeforeTheFirstTrade} from './Recipe';

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshot>;

export const LiveTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={liveTableFrame}>
    <TableFrame><TradePathBeforeTheFirstTrade/><LiveTableCaption/><LiveTable/></TableFrame>
  </TableFrameSource>
  : <ReactLiveTable/>;
