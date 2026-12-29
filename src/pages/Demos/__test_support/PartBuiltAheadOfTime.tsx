import {FC, PropsWithChildren} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {DemoTopics} from '@pages/Demos';
import {ShownTopic} from '@pages/Demos/shownTopic';

type Props = {
  topic: DemoTopics;
};

export const PartBuiltAheadOfTime: FC<PropsWithChildren<Props>> = ({topic, children}) =>
  <PageBuiltAheadOfTime>
    <ShownTopic value={topic}>{children}</ShownTopic>
  </PageBuiltAheadOfTime>;
