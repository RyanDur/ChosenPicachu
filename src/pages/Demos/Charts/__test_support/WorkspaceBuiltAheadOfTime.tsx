import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';
import {TheWorkspace} from '@pages/Demos/Charts/TheWorkspace';
import {Trading} from '@pages/Demos/Market/Trading';
import {PartBuiltAheadOfTime} from '@pages/Demos/__test_support/PartBuiltAheadOfTime';

export const WorkspaceBuiltAheadOfTime: FC = () =>
  <PartBuiltAheadOfTime topic={DemoTopics.charts}>
    <Trading><TheWorkspace/></Trading>
  </PartBuiltAheadOfTime>;
