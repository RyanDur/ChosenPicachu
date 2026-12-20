import {FC} from 'react';
import {WorkingCode} from '../../Recipe';
import {useControls} from '../../Controls';
import {ChecksWritten} from '../../ReaderSettings';
import exchangePath from '../../Market/exchange.ts?path';
import frameBatchPath from '../../Market/frameBatch.ts?path';
import coinbasePath from '../../Market/coinbase.ts?path';
import liveTradesPath from '../../Market/live-trades.ts?path';
import marketSlicePath from '../../Market/marketSlice.ts?path';
import coinbaseWithTypeScriptAlonePath from '../../Market/coinbaseWithTypeScriptAlone.ts?path';
import tracksPath from '../../Market/tracks.ts?path';

const pathsWritten: Record<ChecksWritten, readonly string[]> = {
  maybe: [coinbasePath, exchangePath, frameBatchPath, liveTradesPath, marketSlicePath],
  'typescript-alone': [coinbasePath, coinbaseWithTypeScriptAlonePath, exchangePath, frameBatchPath, liveTradesPath,
    marketSlicePath, tracksPath]
};

export const SocketWorkingCode: FC = () => <WorkingCode paths={pathsWritten[useControls().checksWritten]}/>;
