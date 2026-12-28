import {FC} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {DemoTopics} from '@pages/Demos';
import {TheWorkspace} from '@pages/Demos/Charts/TheWorkspace';
import {Trading} from '@pages/Demos/Market/Trading';
import {ShownTopic} from '@pages/Demos/shownTopic';

export const WorkspaceBuiltAheadOfTime: FC = () =>
  <PageBuiltAheadOfTime>
    <Trading>
      <ShownTopic value={DemoTopics.charts}><TheWorkspace/></ShownTopic>
    </Trading>
  </PageBuiltAheadOfTime>;
