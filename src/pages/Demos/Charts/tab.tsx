import {FC, ReactElement} from 'react';
import {ChartDrawingPart} from './chartDrawingPart';
import {TradeSocketPart} from './tradeSocketPart';
import {TradeHistoryPart} from './tradeHistoryPart';
import {TradeBucketsPart} from './tradeBucketsPart';
import {WorkspacePart} from './workspacePart';
import {ChartPage, chartsBook} from './partPages';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  [chartsBook.tradeSocketPart]: <TradeSocketPart/>,
  [chartsBook.tradeHistoryPart]: <TradeHistoryPart/>,
  [chartsBook.tradeBucketsPart]: <TradeBucketsPart/>,
  [chartsBook.workspacePart]: <WorkspacePart/>
};

export const Room: FC = () => useShownPart().partOrFirst(pages, <ChartDrawingPart/>);
