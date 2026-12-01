import {FC} from 'react';
import {useControls} from '../Controls';
import {marketTrouble} from './Builds';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {TableSnapshot} from './Builds/StillTable';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';

const Trouble: FC = () =>
  <output className="paragraph">{useMarketRead(marketTrouble.said)}</output>;

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
    <Trouble/>
  </TableSnapshot>;

export const LiveTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={liveTableFrame}><TableFrame><LiveTable/></TableFrame></TableFrameSource>
  : <ReactLiveTable/>;
