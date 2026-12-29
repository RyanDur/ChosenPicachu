import {FC} from 'react';
import {DemoTopics} from '@pages/Demos';
import {WorkspacePart} from '@pages/Demos/Charts/workspacePart';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {PartBuiltAheadOfTime} from '@pages/Demos/__test_support/PartBuiltAheadOfTime';

export const WorkspaceBuiltAheadOfTime: FC = () =>
  <PartBuiltAheadOfTime topic={DemoTopics.charts}>
    <LiveMarket><WorkspacePart/></LiveMarket>
  </PartBuiltAheadOfTime>;
