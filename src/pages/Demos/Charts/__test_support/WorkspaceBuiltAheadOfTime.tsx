import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';
import {TheWorkspace} from '@pages/Demos/Charts/TheWorkspace';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {PartBuiltAheadOfTime} from '@pages/Demos/__test_support/PartBuiltAheadOfTime';

export const WorkspaceBuiltAheadOfTime: FC = () =>
  <PartBuiltAheadOfTime topic={DemoTopics.charts}>
    <LiveMarket><TheWorkspace/></LiveMarket>
  </PartBuiltAheadOfTime>;
