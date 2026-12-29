import {FC, PropsWithChildren} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {Tabs, ShownTabContext} from '@pages/Demos/tab';

type Props = {
  tab: Tabs;
};

export const PartBuiltAheadOfTime: FC<PropsWithChildren<Props>> = ({tab, children}) =>
  <PageBuiltAheadOfTime>
    <ShownTabContext value={tab}>{children}</ShownTabContext>
  </PageBuiltAheadOfTime>;
