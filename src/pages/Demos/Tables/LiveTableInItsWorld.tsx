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
import {TradesHeldSaid} from './TradesHeldSaid';
import {TableWindow} from './TableWindow';

const theTableIsMarked = 'a number the newest trade raised is green, and one it lowered is orange';

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshot>;

export const LiveTableInItsWorld: FC = () => dials.world(useControls().world, {
  react: () => <TradesHeldByTheStore>
    <TradePath/>
    <TableWindow instruction={theTableIsMarked}>
      <ReactLiveTable/>
    </TableWindow>
    <TradesHeldSaid/>
  </TradesHeldByTheStore>,
  vanilla: () => <TableFrameSource value={liveTableFrame}>
    <HearsTheFrame>
      <TradesHeldByTheFrame>
        <TradePath/>
        <TableWindow instruction={theTableIsMarked}>
          <TableFrame><UntilTheFrameStands><LiveTable/></UntilTheFrameStands></TableFrame>
        </TableWindow>
        <TradesHeldSaid/>
      </TradesHeldByTheFrame>
    </HearsTheFrame>
  </TableFrameSource>
});
