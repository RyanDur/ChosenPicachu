import {FC} from 'react';
import {useLocation} from 'react-router';
import {demoTab, Tabs} from '@pages/Demos';
import {TabPager} from './TabPager';
import {CarriedLink} from '@navigation/carriedLink';
import {useShownTab} from '../useShownTab';
import './DemoTabs.css';

export const DemoTabs: FC = () => {
  const shown = useShownTab();
  const {pathname} = useLocation();
  return <nav aria-label="demos" className="demo-tabs tabs backdrop-strip field-before field-after">
    <ol className="tab-list">
      {Object.values(Tabs).map(tab => <li key={tab} className="demo-tab caption field attentive backdrop-underlined">
        <CarriedLink to={demoTab.address(tab)} preventScrollReset aria-describedby={`${tab}-point`}
          aria-current={tab === shown ? demoTab.currentAt(pathname, tab) : undefined}
          className="demo-tab-name large-body bold ink void-dot-before reachable">{demoTab.names[tab]}</CarriedLink>
        <span id={`${tab}-point`} className="balanced">{demoTab.points[tab]}</span>
      </li>)}
    </ol>
    <TabPager/>
  </nav>;
};
