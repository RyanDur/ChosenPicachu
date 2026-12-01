import {FC} from 'react';
import {useControls} from '../Controls';
import {marketRefusal} from './Builds/MarketRefusal';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';

const ReactLiveTable: FC = () => <>
  <LiveTable/>
  <output className="paragraph">{useLiveSnapshot().refused && marketRefusal}</output>
</>;

export const LiveTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={liveTableFrame}><TableFrame><LiveTable/></TableFrame></TableFrameSource>
  : <ReactLiveTable/>;
