import {FC, ReactElement} from 'react';
import {ChartDrawingPart} from './chartDrawingPart';
import {TradeSocketPart} from './tradeSocketPart';
import {TradeHistoryPart} from './tradeHistoryPart';
import {TradeBucketsPart} from './tradeBucketsPart';
import {WorkspacePart} from './workspacePart';
import {ChartPage, chartsBook} from './partPages';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  [chartsBook.openASocket]: <TradeSocketPart/>,
  [chartsBook.joinThePast]: <TradeHistoryPart/>,
  [chartsBook.groupTradesIntoBuckets]: <TradeBucketsPart/>,
  [chartsBook.workspace]: <WorkspacePart/>
};

export const Room: FC = () => useShownPart().partOrFirst(pages, <ChartDrawingPart/>);
