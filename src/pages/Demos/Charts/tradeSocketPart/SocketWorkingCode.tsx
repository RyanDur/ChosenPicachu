import {FC} from 'react';
import {WorkingCode} from '../../tutorial';
import {useControls} from '../../readerSettings/useControls';
import {ChecksWritten} from '../../readerSettings';
import exchangePath from '@components/market/exchange.ts?path';
import frameBatchPath from '@components/market/frameBatch.ts?path';
import coinbasePath from '@components/market/coinbase.ts?path';
import liveTradesPath from '@components/market/liveTrades.ts?path';
import marketSlicePath from '@components/market/marketSlice.ts?path';
import coinbaseWithTypeScriptAlonePath from '@components/market/plainTypeScript/coinbaseWithTypeScriptAlone.ts?path';
import tracksPath from '@components/market/plainTypeScript/tracks.ts?path';

const pathsWritten: Record<ChecksWritten, readonly string[]> = {
  maybe: [coinbasePath, exchangePath, frameBatchPath, liveTradesPath, marketSlicePath],
  'typescript-alone': [coinbasePath, coinbaseWithTypeScriptAlonePath, exchangePath, frameBatchPath, liveTradesPath,
    marketSlicePath, tracksPath]
};

export const SocketWorkingCode: FC = () => <WorkingCode paths={pathsWritten[useControls().checksWritten]}/>;
