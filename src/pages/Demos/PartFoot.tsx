import {FC} from 'react';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import {CarriedLink} from '@navigation/search-params';
import {useThePart} from './useThePart';
import './PartFoot.css';

export type Beside = {kind: 'part'; title: string; address: string} | {kind: 'tab'; topic: DemoTopics};
export type Behind = Beside | {kind: 'first-part'};
export type Onward = Beside | {kind: 'last-part-said'};

const PreviousSide: FC = () => {
  const behind = useThePart().previous;
  switch (behind.kind) {
    case 'part':
      return <CarriedLink className="reachable signpost" rel="prev" to={behind.address}>{`Previous: ${behind.title}`}</CarriedLink>;
    case 'tab':
      return <CarriedLink className="reachable signpost" rel="prev" to={demoTab.address(behind.topic)}>
        {`Previous tab: ${demoTab.names[behind.topic]}`}
      </CarriedLink>;
    case 'first-part':
      return null;
  }
};

const NextSide: FC = () => {
  const onward = useThePart().next;
  switch (onward.kind) {
    case 'part':
      return <CarriedLink className="onward reachable signpost" rel="next" to={onward.address}>{`Next: ${onward.title}`}</CarriedLink>;
    case 'tab':
      return <CarriedLink className="onward reachable signpost" rel="next" to={demoTab.address(onward.topic)}>
        {`Next tab: ${demoTab.names[onward.topic]}`}
      </CarriedLink>;
    case 'last-part-said':
      return <p className="onward">This is the last part.</p>;
  }
};

export const PartFoot: FC = () =>
  <nav className="part-foot silver-rule-above" aria-label="Parts, in order">
    <PreviousSide/>
    <NextSide/>
  </nav>;
