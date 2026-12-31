import {FC, ReactElement} from 'react';
import {ChartDrawingPart} from './chartDrawingPart';
import {TradeSocketPart} from './tradeSocketPart';
import {TradeHistoryPart} from './tradeHistoryPart';
import {TradeBucketsPart} from './tradeBucketsPart';
import {WorkspacePart} from './workspacePart';
import {ChartPage} from './partPages';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  'open-a-socket': <TradeSocketPart/>,
  'join-the-past': <TradeHistoryPart/>,
  'group-trades-into-buckets': <TradeBucketsPart/>,
  'the-workspace': <WorkspacePart/>
};

export const Room: FC = () => useShownPart().partOrFirst(pages, <ChartDrawingPart/>);
