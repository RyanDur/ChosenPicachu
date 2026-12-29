import type {ReactNode} from 'react';
import {Maybe} from '@ryandur/sand';
import {Tabs, demoTab} from '../tab';

export type Neighbor = {type: 'part'; title: string; address: string} | {type: 'tab'; tab: Tabs};
export type NeighborOrEnd = Neighbor | {type: 'last-part-said'};
export type PossibleNeighbor = {whenThere: (show: (neighbor: Neighbor) => ReactNode) => ReactNode};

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
