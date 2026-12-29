import {FC, PropsWithChildren} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {Tabs} from '@pages/Demos';
import {ShownTabContext} from '@pages/Demos/shownTabContext';

type Props = {
  tab: Tabs;
};

export const PartBuiltAheadOfTime: FC<PropsWithChildren<Props>> = ({tab, children}) =>
  <PageBuiltAheadOfTime>
    <ShownTabContext value={tab}>{children}</ShownTabContext>
  </PageBuiltAheadOfTime>;
