import {Maybe} from '@ryandur/sand';
import {DemoTopics} from './demoTopics';
import {demoTab} from './demoTab';
import type {Neighbor, NextNeighbor, PreviousNeighbor} from './PartFoot';

const behind = (topic: DemoTopics, partBefore: Maybe<Neighbor>): PreviousNeighbor => {
  const before = partBefore.or(() => demoTab.previous(topic).map((previous): Neighbor => ({type: 'tab', topic: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const lastPartSaid: NextNeighbor = {type: 'last-part-said'};

const onward = (topic: DemoTopics, partAfter: Maybe<Neighbor>): NextNeighbor =>
  partAfter.or(() => demoTab.next(topic).map((next): Neighbor => ({type: 'tab', topic: next})))
    .map((beside): NextNeighbor => beside).orElse(lastPartSaid);

type BookEnds = {
  behind: (topic: DemoTopics, partBefore: Maybe<Neighbor>) => PreviousNeighbor;
  onward: (topic: DemoTopics, partAfter: Maybe<Neighbor>) => NextNeighbor;
};

export const bookEnds: BookEnds = {behind, onward};
