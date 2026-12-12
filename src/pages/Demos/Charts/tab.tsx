import {FC, ReactElement} from 'react';
import {DrawTheChart} from './DrawTheChart';
import {OpenASocket} from './OpenASocket';
import {JoinThePast} from './JoinThePast';
import {GroupTradesIntoBuckets} from './GroupTradesIntoBuckets';
import {TheWorkspace} from './TheWorkspace';
import {ChartPage, chartsBook} from './charts-book';
import {useShownPart} from './useShownPart';

const pages: Record<ChartPage, ReactElement> = {
  [chartsBook.openASocket]: <OpenASocket/>,
  [chartsBook.joinThePast]: <JoinThePast/>,
  [chartsBook.groupTradesIntoBuckets]: <GroupTradesIntoBuckets/>,
  [chartsBook.theWorkspace]: <TheWorkspace/>
};

export const Room: FC = () => useShownPart().either(page => pages[page], () => <DrawTheChart/>);
