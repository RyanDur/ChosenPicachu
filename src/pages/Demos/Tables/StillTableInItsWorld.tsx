import {FC} from 'react';
import {useControls} from '../Controls';
import {marketRefusal, StillSnapshot, StillTable, useStillSnapshot} from './Builds/StillTable';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';

const Refusal: FC = () =>
  <p className="paragraph" role="status">
    {useStillSnapshot().refused && marketRefusal}
  </p>;

const ReactStillTable: FC = () =>
  <StillSnapshot value={useMarketSnapshot()}>
    <StillTable/>
    <Refusal/>
  </StillSnapshot>;

export const StillTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={stillTableFrame}><TableFrame><StillTable/></TableFrame></TableFrameSource>
  : <ReactStillTable/>;
