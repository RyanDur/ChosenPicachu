import {Maybe} from '@ryandur/sand';
import {Tabs} from './tabs';
import {demoTab} from './demoTab';
import type {Neighbor, NeighborOrEnd, PossibleNeighbor} from './PartFoot';

const behind = (tab: Tabs, partBefore: Maybe<Neighbor>): PossibleNeighbor => {
  const before = partBefore.or(() => demoTab.previous(tab).map((previous): Neighbor => ({type: 'tab', tab: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const lastPartSaid: NeighborOrEnd = {type: 'last-part-said'};

const onward = (tab: Tabs, partAfter: Maybe<Neighbor>): NeighborOrEnd =>
  partAfter.or(() => demoTab.next(tab).map((next): Neighbor => ({type: 'tab', tab: next})))
    .map((neighbor): NeighborOrEnd => neighbor).orElse(lastPartSaid);

type BookEnds = {
  behind: (tab: Tabs, partBefore: Maybe<Neighbor>) => PossibleNeighbor;
  onward: (tab: Tabs, partAfter: Maybe<Neighbor>) => NeighborOrEnd;
};

export const bookEnds: BookEnds = {behind, onward};
