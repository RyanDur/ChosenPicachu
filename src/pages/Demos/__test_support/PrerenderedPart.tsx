import {FC, PropsWithChildren} from 'react';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {Tabs, ShownTabContext} from '@pages/Demos/tab';
import {PartsIndexContext} from '@pages/Demos/PartsLayout';
import {tabParts} from '@pages/Demos/tabParts';

type Props = {
  tab: Tabs;
};

export const PrerenderedPart: FC<PropsWithChildren<Props>> = ({tab, children}) =>
  <PrerenderedPage>
    <ShownTabContext value={tab}>
      <PartsIndexContext value={tabParts[tab]}>{children}</PartsIndexContext>
    </ShownTabContext>
  </PrerenderedPage>;
