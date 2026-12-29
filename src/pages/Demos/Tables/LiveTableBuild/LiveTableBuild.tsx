import {FC} from 'react';
import {useControls} from '../../Controls';
import {LiveTable} from '../builds/LiveTable';
import {TableSnapshot} from '../builds/StillTable';
import {liveTableFrame} from '../builds/LiveTable/vanilla';
import {FrameHeardProvider, TableFrameSource, PendingFrameContent} from '../frame';
import {TableFrame} from '../frame/TableFrame';
import {TradePath} from '../recipe/TradePath';
import {dials} from '../../ReaderSettings';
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
          <TableFrame><PendingFrameContent><LiveTable/></PendingFrameContent></TableFrame>
        </TableFigure>
        <TradesHeldCount/>
      </FrameTradesProvider>
    </FrameHeardProvider>
  </TableFrameSource>
});
