import {FC} from 'react';
import {useControls} from '../Controls';
import {StillSnapshot, StillTable, stillTableFrame, useStillSnapshot} from './Builds/StillTable';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';

const Refusal: FC = () =>
  <p className="paragraph" role="status">
    {useStillSnapshot().refused && 'The market didn’t answer. Reload to try again.'}
  </p>;

const ReactStillTable: FC = () =>
  <StillSnapshot value={useMarketSnapshot()}>
    <StillTable/>
    <Refusal/>
  </StillSnapshot>;

export const StillTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={stillTableFrame}><TableFrame><StillTable/></TableFrame></TableFrameSource>
  : <ReactStillTable/>;
