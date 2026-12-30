import {FC} from 'react';
import {WorkingCode} from '../../tutorial';
import {useControls} from '../../readerSettings/useControls';
import {RequestWritten} from '../../readerSettings';
import candlesPath from '@components/market/candles/candles.ts?path';
import historyPath from '@components/market/coinbaseHistory.ts?path';
import exchangePath from '@components/market/exchange.ts?path';
import plainHistoryPath from '@components/market/plainTypeScript/plainHistory.ts?path';
import periodsPath from '@components/market/candles/periods.ts?path';
import httpPath from '@transport/http.ts?path';
import decodedPath from '@transport/decoded.ts?path';
import refusalsPath from '@transport/refusals.ts?path';

const pathsWritten: Record<RequestWritten, readonly string[]> = {
  'async-result': [candlesPath, historyPath, exchangePath, httpPath, refusalsPath, decodedPath, periodsPath],
  'typescript-alone': [historyPath, plainHistoryPath, refusalsPath, periodsPath]
};

export const PastWorkingCode: FC = () => <WorkingCode paths={pathsWritten[useControls().requestWritten]}/>;
