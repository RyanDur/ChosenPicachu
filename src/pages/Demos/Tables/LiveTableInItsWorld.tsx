import {FC} from 'react';
import {useControls} from '../Controls';
import {marketRefusal} from './Builds';
import {LiveTable} from './Builds/LiveTable';
import {marketReads} from '@pages/Demos/Market';
import {useMarketRead} from '@pages/Demos/Market/Trading';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';

const Refusal: FC = () =>
  <output className="paragraph">
    {useMarketRead(marketReads.historyStatus) === 'refused' && marketRefusal}
  </output>;

const ReactLiveTable: FC = () => <>
  <LiveTable/>
  <Refusal/>
</>;

export const LiveTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={liveTableFrame}><TableFrame><LiveTable/></TableFrame></TableFrameSource>
  : <ReactLiveTable/>;
