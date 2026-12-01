import {FC} from 'react';
import {useControls} from '../Controls';
import {marketRefusal} from './Builds';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';

const Refusal: FC = () =>
  <output className="paragraph">
    {useLiveSnapshot().refused && marketRefusal}
  </output>;

const ReactLiveTable: FC = () => <>
  <LiveTable/>
  <Refusal/>
</>;

export const LiveTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={liveTableFrame}><TableFrame><LiveTable/></TableFrame></TableFrameSource>
  : <ReactLiveTable/>;
