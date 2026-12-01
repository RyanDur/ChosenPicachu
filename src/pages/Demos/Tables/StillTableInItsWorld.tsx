import {FC} from 'react';
import {useControls} from '../Controls';
import {TableSnapshot, StillTable, useTableSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const ReactStillTable: FC = () =>
  <TableSnapshot value={useMarketSnapshot()}>
    <StillTable/>
    <Refusal/>
  </TableSnapshot>;

export const StillTableInItsWorld: FC = () => useControls().world === 'vanilla'
  ? <TableFrameSource value={stillTableFrame}><TableFrame><StillTable/></TableFrame></TableFrameSource>
  : <ReactStillTable/>;
