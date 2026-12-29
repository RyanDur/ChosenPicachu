import {FC, PropsWithChildren} from 'react';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {Tabs, ShownTabContext} from '@pages/Demos/tab';
import {ListedPartsContext} from '@pages/Demos/listedPartsContext';
import {tabParts} from '@pages/Demos/tabParts';

type Props = {
  tab: Tabs;
};

export const PartBuiltAheadOfTime: FC<PropsWithChildren<Props>> = ({tab, children}) =>
  <PageBuiltAheadOfTime>
    <ShownTabContext value={tab}>
      <ListedPartsContext value={tabParts[tab]}>{children}</ListedPartsContext>
    </ShownTabContext>
  </PageBuiltAheadOfTime>;
