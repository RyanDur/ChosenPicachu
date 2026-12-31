import {FC} from 'react';
import {useLocation} from 'react-router';
import {demoTab, useShownTab} from '@pages/Demos/tab';
import {CarriedLink} from '@navigation/carriedLink';
import {pagerNeighbors} from './pagerNeighbors';
import './TabPager.css';

export const TabPager: FC = () => {
  const tab = useShownTab();
  const ariaCurrent = demoTab.currentAt(useLocation().pathname, tab);
  const neighbors = pagerNeighbors(tab);

  return <>
    {neighbors.whenPrevious(previousTab =>
      <CarriedLink key="previous" to={demoTab.address(previousTab)} className="tab-pager previous icon-button borderless field attentive reachable">
        <span className="off-screen">Previous tab: {demoTab.names[previousTab]}</span>
      </CarriedLink>)}
    <CarriedLink key={neighbors.currentPlace} to={demoTab.address(tab)} aria-current={ariaCurrent} className="tab-pager current path field attentive bold reachable">
      {demoTab.names[tab]}
    </CarriedLink>
    {neighbors.whenNext(nextTab =>
      <CarriedLink key="next" to={demoTab.address(nextTab)} className="tab-pager next icon-button borderless field attentive reachable">
        <span className="off-screen">Next tab: {demoTab.names[nextTab]}</span>
      </CarriedLink>)}
  </>;
};
