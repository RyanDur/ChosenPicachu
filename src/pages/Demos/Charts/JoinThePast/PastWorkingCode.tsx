import {FC} from 'react';
import {WorkingCode} from '../../Recipe';
import {useControls} from '../../Controls';
import {RequestWritten} from '../../ReaderSettings';
import candlesPath from '../../Market/candles.ts?path';
import historyPath from '../../Market/coinbase-history.ts?path';
import exchangePath from '../../Market/exchange.ts?path';
import historyWithTypeScriptAlonePath from '../../Market/historyWithTypeScriptAlone.ts?path';
import periodsPath from '../../Market/periods.ts?path';
import httpPath from '@transport/http.ts?path';
import decodedPath from '@transport/decoded.ts?path';
import refusalsPath from '@transport/refusals.ts?path';

const pathsWritten: Record<RequestWritten, readonly string[]> = {
  'async-result': [candlesPath, historyPath, exchangePath, httpPath, refusalsPath, decodedPath, periodsPath],
  'typescript-alone': [historyPath, historyWithTypeScriptAlonePath, refusalsPath, periodsPath]
};

export const PastWorkingCode: FC = () => <WorkingCode paths={pathsWritten[useControls().requestWritten]}/>;
