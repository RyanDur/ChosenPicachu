import {FC} from 'react';
import {Tabs} from '@pages/Demos/tab';
import {WorkspacePart} from '@pages/Demos/Charts/workspacePart';
import {LiveMarket} from '@pages/Demos/LiveMarket';
import {PrerenderedPart} from '@pages/Demos/__test_support/PrerenderedPart';

export const PrerenderedWorkspace: FC = () =>
  <PrerenderedPart tab={Tabs.charts}>
    <LiveMarket><WorkspacePart/></LiveMarket>
  </PrerenderedPart>;
