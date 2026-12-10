import {FC, ReactNode} from 'react';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import {CarriedLink} from '@navigation/carried-link';
import {unions} from '@components/unions';
import {useThePart} from './useThePart';
import './PartFoot.css';

export type Beside = {kind: 'part'; title: string; address: string} | {kind: 'tab'; topic: DemoTopics};
export type Onward = Beside | {kind: 'last-part-said'};
export type Behind = {whenThere: (show: (beside: Beside) => ReactNode) => ReactNode};
export type Ahead = {whenThere: (show: (onward: Onward) => ReactNode) => ReactNode};

const PreviousSide: FC = () => useThePart().previous.whenThere(beside => unions.caseOf(beside, 'kind', {
  'part': ({address, title}): ReactNode =>
    <CarriedLink className="reachable signpost" rel="prev" to={address}>{`Previous: ${title}`}</CarriedLink>,
  'tab': ({topic}): ReactNode => <CarriedLink className="reachable signpost" rel="prev" to={demoTab.address(topic)}>
    {`Previous tab: ${demoTab.names[topic]}`}
  </CarriedLink>
}));

const NextSide: FC = () => useThePart().next.whenThere(onward => unions.caseOf(onward, 'kind', {
  'part': ({address, title}): ReactNode =>
    <CarriedLink className="onward reachable signpost" rel="next" to={address}>{`Next: ${title}`}</CarriedLink>,
  'tab': ({topic}): ReactNode => <CarriedLink className="onward reachable signpost" rel="next" to={demoTab.address(topic)}>
    {`Next tab: ${demoTab.names[topic]}`}
  </CarriedLink>,
  'last-part-said': (): ReactNode => <p className="onward">This is the last part.</p>
}));

export const PartFoot: FC = () =>
  <nav className="part-foot silver-rule-above" aria-label="Parts, in order">
    <PreviousSide/>
    <NextSide/>
  </nav>;
