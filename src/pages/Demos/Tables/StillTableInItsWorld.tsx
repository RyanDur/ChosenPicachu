import {FC} from 'react';
import {useControls} from '../Controls';
import {numberSets, TableSnapshot, StillTable, useTableSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource, UntilTheFrameStands} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';
import {useChosenForTheTable} from './useChosenForTheTable';
import {dials} from '../ReaderSettings';

const Refusal: FC = () =>
  <output className="paragraph">
    {useTableSnapshot().refused && marketRefusal}
  </output>;

const ReactStillTable: FC = () => {
  const numbers = useChosenForTheTable().numbersOr('market');
  return <TableSnapshot value={numberSets.shown(numbers, useMarketSnapshot())}>
    <StillTable/>
    <Refusal/>
  </TableSnapshot>;
};

export const StillTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <TableFrameSource value={stillTableFrame}>
    <TableFrame><UntilTheFrameStands><StillTable/></UntilTheFrameStands></TableFrame>
  </TableFrameSource>
});
