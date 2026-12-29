import {FC, PropsWithChildren} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {DemoTopics} from '@pages/Demos';
import {ShownTopicContext} from '@pages/Demos/shownTopicContext';

type Props = {
  topic: DemoTopics;
};

export const PartBuiltAheadOfTime: FC<PropsWithChildren<Props>> = ({topic, children}) =>
  <PageBuiltAheadOfTime>
    <ShownTopicContext value={topic}>{children}</ShownTopicContext>
  </PageBuiltAheadOfTime>;
