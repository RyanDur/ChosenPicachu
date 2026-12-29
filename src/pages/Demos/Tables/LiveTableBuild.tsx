import {FC} from 'react';
import {useControls} from '../Controls';
import {LiveTable, useLiveSnapshot} from './Builds/LiveTable';
import {TableSnapshot} from './Builds/StillTable';
import {liveTableFrame} from './Builds/LiveTable/Vanilla';
import {FrameHeardProvider, TableFrameSource, FramePending} from './Frame';
import {TableFrame} from './Frame/TableFrame';
import {TradePath} from './Recipe/TradePath';
import {dials} from '../ReaderSettings';
import {FrameTradesProvider} from './FrameTradesProvider';
import {StoreTradesProvider} from './StoreTradesProvider';
import {TradesHeldCount} from './TradesHeldCount';
import {TableFigure} from './TableFigure';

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
          <TableFrame><FramePending><LiveTable/></FramePending></TableFrame>
        </TableFigure>
        <TradesHeldCount/>
      </FrameTradesProvider>
    </FrameHeardProvider>
  </TableFrameSource>
});
