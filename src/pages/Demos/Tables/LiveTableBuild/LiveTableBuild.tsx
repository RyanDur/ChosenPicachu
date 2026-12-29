import {FC} from 'react';
import {useControls} from '../../controls';
import {LiveTable} from '../builds/LiveTable';
import {TableSnapshot} from '../builds/StillTable';
import {liveTableFrame} from '../builds/LiveTable/vanilla';
import {FrameHeardProvider, TableFrameSource, PendingFrameGate} from '../frame';
import {TableFrame} from '../frame/TableFrame';
import {TradePath} from '../recipe/TradePath';
import {dials} from '../../readerSettings';
import {FrameTradesProvider} from '../FrameTradesProvider';
import {StoreTradesProvider} from '../StoreTradesProvider';
import {TradesHeldCount} from '../TradesHeldCount';
import {TableFigure} from '../TableFigure';
import {useLiveSnapshot} from './useLiveSnapshot';

const theTableIsMarked = 'a number the newest trade raised is green, and one it lowered is orange';

const ReactLiveTable: FC = () =>
  <TableSnapshot value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshot>;

export const LiveTableBuild: FC = () => dials.world(useControls().world, {
  react: () => <StoreTradesProvider>
    <TradePath/>
    <TableFigure instruction={theTableIsMarked}>
      <ReactLiveTable/>
    </TableFigure>
    <TradesHeldCount/>
  </StoreTradesProvider>,
  vanilla: () => <TableFrameSource value={liveTableFrame}>
    <FrameHeardProvider>
      <FrameTradesProvider>
        <TradePath/>
        <TableFigure instruction={theTableIsMarked}>
          <TableFrame><PendingFrameGate><LiveTable/></PendingFrameGate></TableFrame>
        </TableFigure>
        <TradesHeldCount/>
      </FrameTradesProvider>
    </FrameHeardProvider>
  </TableFrameSource>
});
