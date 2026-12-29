import {Maybe} from '@ryandur/sand';
import {DemoTopics} from './demoTopics';
import {demoTab} from './demoTab';
import type {Neighbor, NeighborOrEnd, PossibleNeighbor} from './PartFoot';

const behind = (topic: DemoTopics, partBefore: Maybe<Neighbor>): PossibleNeighbor => {
  const before = partBefore.or(() => demoTab.previous(topic).map((previous): Neighbor => ({type: 'tab', topic: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const lastPartSaid: NeighborOrEnd = {type: 'last-part-said'};

const onward = (topic: DemoTopics, partAfter: Maybe<Neighbor>): NeighborOrEnd =>
  partAfter.or(() => demoTab.next(topic).map((next): Neighbor => ({type: 'tab', topic: next})))
    .map((neighbor): NeighborOrEnd => neighbor).orElse(lastPartSaid);

type BookEnds = {
  behind: (topic: DemoTopics, partBefore: Maybe<Neighbor>) => PossibleNeighbor;
  onward: (topic: DemoTopics, partAfter: Maybe<Neighbor>) => NeighborOrEnd;
};

export const bookEnds: BookEnds = {behind, onward};
