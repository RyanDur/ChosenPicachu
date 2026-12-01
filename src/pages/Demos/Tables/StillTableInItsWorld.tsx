import {FC} from 'react';
import {useControls} from '../Controls';
import {StillSnapshot, StillTable, useStillSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds/MarketRefusal';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';

const Refusal: FC = () =>
  <output className="paragraph">
    {useStillSnapshot().refused && marketRefusal}
  </output>;

const ReactStillTable: FC = () =>
  <StillSnapshot value={useMarketSnapshot()}>
    <StillTable/>
    <Refusal/>
  </StillSnapshot>;

export const StillTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={stillTableFrame}><TableFrame><StillTable/></TableFrame></TableFrameSource>
  : <ReactStillTable/>;
