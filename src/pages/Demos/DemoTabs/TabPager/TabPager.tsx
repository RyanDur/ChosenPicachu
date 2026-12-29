import {FC} from 'react';
import {useLocation} from 'react-router';
import {demoTab} from '@pages/Demos';
import {CarriedLink} from '@navigation/carriedLink';
import {useShownTopic} from '../../useShownTopic';
import './TabPager.css';

export const TabPager: FC = () => {
  const topic = useShownTopic();
  const ariaCurrent = demoTab.currentAt(useLocation().pathname, topic);
  const previous = demoTab.previous(topic);
  const next = demoTab.next(topic);
  const currentSlot = next.either(() => previous.either(() => 'current', () => 'previous'), () => 'next');

  return <>
    {previous.map(previousTopic =>
      <CarriedLink key="previous" to={demoTab.address(previousTopic)} className="tab-pager previous icon-button borderless field attentive reachable">
        <span className="off-screen">Previous tab: {demoTab.names[previousTopic]}</span>
      </CarriedLink>).orNull()}
    <CarriedLink key={currentSlot} to={demoTab.address(topic)} aria-current={ariaCurrent} className="tab-pager current path field attentive bold reachable">
      {demoTab.names[topic]}
    </CarriedLink>
    {next.map(nextTopic =>
      <CarriedLink key="next" to={demoTab.address(nextTopic)} className="tab-pager next icon-button borderless field attentive reachable">
        <span className="off-screen">Next tab: {demoTab.names[nextTopic]}</span>
      </CarriedLink>).orNull()}
  </>;
};
