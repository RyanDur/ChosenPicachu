import {FC} from 'react';
import {useControls} from '../Controls';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {TableSnapshot} from './Builds/StillTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {HearsTheFrame, TableFrame, TableFrameSource, UntilTheFrameStands} from './Frame';
import {TradePath} from './Recipe';
import {dials} from '../ReaderSettings';
import {TradesHeldByTheFrame} from './TradesHeldByTheFrame';
import {TradesHeldByTheStore} from './TradesHeldByTheStore';
import {TableWindow} from './TableWindow';
import {TradePathByTheFrame} from './TradePathByTheFrame';

const theTableIsMarked = 'a number the newest trade raised is green, and one it lowered is orange';

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshot>;

export const LiveTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <>
    <TradePath/>
    <TableWindow instruction={theTableIsMarked}>
      <ReactLiveTable/>
    </TableWindow>
    <TradesHeldByTheStore/>
  </>,
  vanilla: () => <TableFrameSource value={liveTableFrame}>
    <HearsTheFrame>
      <TradePathByTheFrame/>
      <TableWindow instruction={theTableIsMarked}>
        <TableFrame><UntilTheFrameStands><LiveTable/></UntilTheFrameStands></TableFrame>
      </TableWindow>
      <TradesHeldByTheFrame/>
    </HearsTheFrame>
  </TableFrameSource>
});
