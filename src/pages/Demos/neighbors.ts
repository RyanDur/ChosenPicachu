import {Maybe} from '@ryandur/sand';
import {Tabs} from './tabs';
import {demoTab} from './demoTab';
import type {Neighbor, NeighborOrEnd, PossibleNeighbor} from './PartFoot';

const before = (tab: Tabs, partBefore: Maybe<Neighbor>): PossibleNeighbor => {
  const neighbor = partBefore.or(() => demoTab.previous(tab).map((previous): Neighbor => ({type: 'tab', tab: previous})));
  return {whenThere: show => neighbor.map(show).orElse(null)};
};

const lastPartSaid: NeighborOrEnd = {type: 'last-part-said'};

const after = (tab: Tabs, partAfter: Maybe<Neighbor>): NeighborOrEnd =>
  partAfter.or(() => demoTab.next(tab).map((next): Neighbor => ({type: 'tab', tab: next})))
    .map((neighbor): NeighborOrEnd => neighbor).orElse(lastPartSaid);

type Neighbors = {
  before: (tab: Tabs, partBefore: Maybe<Neighbor>) => PossibleNeighbor;
  after: (tab: Tabs, partAfter: Maybe<Neighbor>) => NeighborOrEnd;
};

export const neighbors: Neighbors = {before, after};
