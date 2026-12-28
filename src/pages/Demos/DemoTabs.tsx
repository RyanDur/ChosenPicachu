import {FC} from 'react';
import {useLocation} from 'react-router';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import {TabPager} from './TabPager';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {tabListLook, tabsLook} from '@navigation/Tabs';
import {useShownTopic} from './useShownTopic';
import './DemoTabs.css';

export const DemoTabs: FC = () => {
  const shown = useShownTopic();
  const {pathname} = useLocation();
  return <nav aria-label="demos" className={classes.of(tabsLook, 'demo-tabs', 'field-before field-after')}>
    <ol className={tabListLook}>
      {Object.values(DemoTopics).map(topic => <li key={topic} className="demo-tab caption field attentive backdrop-underlined">
        <CarriedLink to={demoTab.address(topic)} preventScrollReset aria-describedby={`${topic}-point`}
          aria-current={topic === shown ? demoTab.currentAt(pathname, topic) : undefined}
          className="demo-tab-name large-body bold ink void-dot-before reachable">{demoTab.names[topic]}</CarriedLink>
        <span id={`${topic}-point`} className="balanced">{demoTab.points[topic]}</span>
      </li>)}
    </ol>
    <TabPager/>
  </nav>;
};
