import {FC} from 'react';
import {WorkingCode} from '../../tutorial';
import {useControls} from '../../readerSettings/useControls';
import {RequestWay} from '../../readerSettings';
import candlesPath from '@components/market/candles/candles.ts?path';
import historyPath from '@components/market/coinbaseHistory.ts?path';
import exchangePath from '@components/market/exchange.ts?path';
import plainHistoryPath from '@components/market/plainTypeScript/plainHistory.ts?path';
import periodsPath from '@components/market/candles/periods.ts?path';
import httpPath from '@transport/http.ts?path';
import decodedPath from '@transport/decoded.ts?path';
import errorsByStatusPath from '@transport/errorsByStatus.ts?path';

const pathsWritten: Record<RequestWay, readonly string[]> = {
  'async-result': [candlesPath, historyPath, exchangePath, httpPath, errorsByStatusPath, decodedPath, periodsPath],
  'typescript-alone': [historyPath, plainHistoryPath, errorsByStatusPath, periodsPath]
};

export const PastWorkingCode: FC = () => <WorkingCode paths={pathsWritten[useControls().requestWay]}/>;
