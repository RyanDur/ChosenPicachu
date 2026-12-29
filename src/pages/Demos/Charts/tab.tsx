import {FC, ReactElement} from 'react';
import {ChartDrawingPart} from './ChartDrawingPart';
import {TradeSocketPart} from './TradeSocketPart';
import {TradeHistoryPart} from './TradeHistoryPart';
import {TradeBucketsPart} from './TradeBucketsPart';
import {WorkspacePart} from './WorkspacePart';
import {ChartPage, chartsBook} from './chartsBook';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  [chartsBook.openASocket]: <TradeSocketPart/>,
  [chartsBook.joinThePast]: <TradeHistoryPart/>,
  [chartsBook.groupTradesIntoBuckets]: <TradeBucketsPart/>,
  [chartsBook.theWorkspace]: <WorkspacePart/>
};

export const Room: FC = () => useShownPart().partOrFirst(pages, <ChartDrawingPart/>);
