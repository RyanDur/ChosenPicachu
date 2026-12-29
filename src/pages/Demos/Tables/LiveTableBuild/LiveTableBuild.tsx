import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {LiveTable} from '../builds/LiveTable';
import {TableSnapshotContext} from '../builds/StillTable';
import {liveTableFrame} from '../builds/LiveTable/vanilla';
import {FrameHeardProvider, FrameSourceContext, PendingFrameGate} from '../frame';
import {TableFrame} from '../frame/TableFrame';
import {TradePath} from '../recipe/TradePath';
import {worldBuild} from '../world';
import {FrameTradesProvider} from '../FrameTradesProvider';
import {StoreTradesProvider} from '../StoreTradesProvider';
import {TradesHeldCount} from '../TradesHeldCount';
import {TableFigure} from '../TableFigure';
import {useLiveSnapshot} from './useLiveSnapshot';

const theTableIsMarked = 'a number the newest trade raised is green, and one it lowered is orange';

const ReactLiveTable: FC = () =>
  <TableSnapshotContext value={useLiveSnapshot()}>
    <LiveTable/>
  </TableSnapshotContext>;

export const LiveTableBuild: FC = () => worldBuild.of(useControls().world, {
  react: () => <StoreTradesProvider>
    <TradePath/>
    <TableFigure instruction={theTableIsMarked}>
      <ReactLiveTable/>
    </TableFigure>
    <TradesHeldCount/>
  </StoreTradesProvider>,
  vanilla: () => <FrameSourceContext value={liveTableFrame}>
    <FrameHeardProvider>
      <FrameTradesProvider>
        <TradePath/>
        <TableFigure instruction={theTableIsMarked}>
          <TableFrame><PendingFrameGate><LiveTable/></PendingFrameGate></TableFrame>
        </TableFigure>
        <TradesHeldCount/>
      </FrameTradesProvider>
    </FrameHeardProvider>
  </FrameSourceContext>
});
