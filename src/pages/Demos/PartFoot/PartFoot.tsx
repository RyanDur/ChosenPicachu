import {FC, ReactNode} from 'react';
import {Tabs} from '../tabs';
import {demoTab} from '../demoTab';
import {CarriedLink} from '@navigation/carriedLink';
import {unions} from '@components/unions';
import {useCurrentPart} from '../useCurrentPart';
import './PartFoot.css';

export type Neighbor = {type: 'part'; title: string; address: string} | {type: 'tab'; tab: Tabs};
export type NeighborOrEnd = Neighbor | {type: 'last-part-said'};
export type PossibleNeighbor = {whenThere: (show: (neighbor: Neighbor) => ReactNode) => ReactNode};

const PreviousSide: FC = () => useCurrentPart().previous.whenThere(neighbor => unions.caseOf(neighbor, {
  'part': ({address, title}): ReactNode =>
    <CarriedLink className="reachable signpost" rel="prev" to={address}>{`Previous: ${title}`}</CarriedLink>,
  'tab': ({tab}): ReactNode => <CarriedLink className="reachable signpost" rel="prev" to={demoTab.address(tab)}>
    {`Previous tab: ${demoTab.names[tab]}`}
  </CarriedLink>
}));

const NextSide: FC = () => unions.caseOf(useCurrentPart().next, {
  'part': ({address, title}): ReactNode =>
    <CarriedLink className="onward reachable signpost" rel="next" to={address}>{`Next: ${title}`}</CarriedLink>,
  'tab': ({tab}): ReactNode => <CarriedLink className="onward reachable signpost" rel="next" to={demoTab.address(tab)}>
    {`Next tab: ${demoTab.names[tab]}`}
  </CarriedLink>,
  'last-part-said': (): ReactNode => <p className="onward">This is the last part.</p>
});

export const PartFoot: FC = () =>
  <nav className="part-foot silver-rule-above" aria-label="Parts, in order">
    <PreviousSide/>
    <NextSide/>
  </nav>;
