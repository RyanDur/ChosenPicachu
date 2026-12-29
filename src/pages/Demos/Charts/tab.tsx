import {FC, ReactElement} from 'react';
import {ChartDrawingPart} from './chartDrawingPart';
import {TradeSocketPart} from './tradeSocketPart';
import {TradeHistoryPart} from './tradeHistoryPart';
import {TradeBucketsPart} from './tradeBucketsPart';
import {WorkspacePart} from './workspacePart';
import {ChartPage, chartsBook} from './chartsBook';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  [chartsBook.openASocket]: <TradeSocketPart/>,
  [chartsBook.joinThePast]: <TradeHistoryPart/>,
  [chartsBook.groupTradesIntoBuckets]: <TradeBucketsPart/>,
  [chartsBook.theWorkspace]: <WorkspacePart/>
};

export const Room: FC = () => useShownPart().partOrFirst(pages, <ChartDrawingPart/>);
