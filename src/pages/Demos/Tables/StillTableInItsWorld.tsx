import {FC} from 'react';
import {useControls} from '../Controls';
import {TableSnapshot, StillTable, useTableSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {numberSets} from './numberSets';
import {dials} from '../ReaderSettings';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const ReactStillTable: FC = () =>
  <TableSnapshot value={numberSets.shown(useControls().numbers, useMarketSnapshot())}>
    <StillTable/>
    <Refusal/>
  </TableSnapshot>;

export const StillTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <TableFrameSource value={stillTableFrame}><TableFrame><StillTable/></TableFrame></TableFrameSource>
});
