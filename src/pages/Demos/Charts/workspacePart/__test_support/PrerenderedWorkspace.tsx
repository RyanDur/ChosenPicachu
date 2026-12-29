import {FC} from 'react';
import {Tabs} from '@pages/Demos/tab';
import {WorkspacePart} from '@pages/Demos/Charts/workspacePart';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {PartBuiltAheadOfTime} from '@pages/Demos/__test_support/PartBuiltAheadOfTime';

export const PrerenderedWorkspace: FC = () =>
  <PartBuiltAheadOfTime tab={Tabs.charts}>
    <LiveMarket><WorkspacePart/></LiveMarket>
  </PartBuiltAheadOfTime>;
