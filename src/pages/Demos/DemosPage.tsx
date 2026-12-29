import {FC, PropsWithChildren} from 'react';
import './DemosPage.css';
import './Tutorials.css';
import {Tabs} from './tabs';
import {demoTab} from './demoTab';
import {DemoTabs} from './DemoTabs';
import {TabLink} from './TabLink';
import {useShownTab} from './useShownTab';

export const DemosPage: FC<PropsWithChildren> = ({children}) => {
  const tab = useShownTab();
  return <>
    <p className="demos-opening paragraph">
      Each tab below is one feature a page needs, and each adds one thing to the tabs before it.
      Start with <TabLink to={Tabs.accordions}>the accordions</TabLink> if HTML, CSS and JavaScript are
      new to you. Otherwise start at the first tab that adds something you don’t know, or go to the tab whose bug you
      came with.
    </p>
    <DemoTabs/>
    <section id="about" aria-label={demoTab.names[tab]} className="about">
      {children}
    </section>
  </>;
};
