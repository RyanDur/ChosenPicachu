import {FC} from 'react';
import {useLocation} from 'react-router';
import {demoTab} from '@pages/Demos';
import {CarriedLink} from '@navigation/carriedLink';
import {useShownTab} from '../../useShownTab';
import './TabPager.css';

export const TabPager: FC = () => {
  const tab = useShownTab();
  const ariaCurrent = demoTab.currentAt(useLocation().pathname, tab);
  const previous = demoTab.previous(tab);
  const next = demoTab.next(tab);
  const currentSlot = next.either(() => previous.either(() => 'current', () => 'previous'), () => 'next');

  return <>
    {previous.map(previousTopic =>
      <CarriedLink key="previous" to={demoTab.address(previousTopic)} className="tab-pager previous icon-button borderless field attentive reachable">
        <span className="off-screen">Previous tab: {demoTab.names[previousTopic]}</span>
      </CarriedLink>).orNull()}
    <CarriedLink key={currentSlot} to={demoTab.address(tab)} aria-current={ariaCurrent} className="tab-pager current path field attentive bold reachable">
      {demoTab.names[tab]}
    </CarriedLink>
    {next.map(nextTopic =>
      <CarriedLink key="next" to={demoTab.address(nextTopic)} className="tab-pager next icon-button borderless field attentive reachable">
        <span className="off-screen">Next tab: {demoTab.names[nextTopic]}</span>
      </CarriedLink>).orNull()}
  </>;
};
