import {FC, useMemo} from 'react';
import {useControls} from '../Controls';
import {numberSets, TableSnapshot, StillTable, useTableSnapshot} from './Builds/StillTable';
import {marketRefusal} from './Builds';
import {stillTableFrame} from './Builds/StillTable/Vanilla';
import {TableFrame, TableFrameSource} from './Frame';
import {useMarketSnapshot} from './useMarketSnapshot';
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

const VanillaStillTable: FC = () => {
  const {widths, numbers} = useControls();
  const readerChoices = useMemo(() => ({widths, numbers}), [widths, numbers]);
  return <TableFrameSource value={stillTableFrame}>
    <TableFrame readerChoices={readerChoices}><StillTable/></TableFrame>
  </TableFrameSource>;
};

export const StillTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <ReactStillTable/>,
  vanilla: () => <VanillaStillTable/>
});
