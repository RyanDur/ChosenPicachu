import {Maybe} from '@ryandur/sand';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import type {Beside, Onward, WayBack} from './PartFoot';

const behind = (topic: DemoTopics, partBefore: Maybe<Beside>): WayBack => {
  const before = partBefore.or(() => demoTab.previous(topic).map((previous): Beside => ({kind: 'tab', topic: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const lastPartSaid: Onward = {kind: 'last-part-said'};

const onward = (topic: DemoTopics, partAfter: Maybe<Beside>): Onward =>
  partAfter.or(() => demoTab.next(topic).map((next): Beside => ({kind: 'tab', topic: next})))
    .map((beside): Onward => beside).orElse(lastPartSaid);

type BookEnds = {
  behind: (topic: DemoTopics, partBefore: Maybe<Beside>) => WayBack;
  onward: (topic: DemoTopics, partAfter: Maybe<Beside>) => Onward;
};

export const bookEnds: BookEnds = {behind, onward};
