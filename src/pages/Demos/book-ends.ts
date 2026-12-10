import {Maybe} from '@ryandur/sand';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import type {Behind, Beside, Onward} from './PartFoot';

const behind = (topic: DemoTopics, partBefore: Maybe<Beside>): Behind => {
  const before = partBefore.or(() => demoTab.previous(topic).map((previous): Beside => ({kind: 'tab', topic: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const onward = (topic: DemoTopics): Onward =>
  demoTab.next(topic).map((next): Onward => ({kind: 'tab', topic: next})).orElse({kind: 'last-part-said'});

type BookEnds = {
  behind: (topic: DemoTopics, partBefore: Maybe<Beside>) => Behind;
  onward: (topic: DemoTopics) => Onward;
};

export const bookEnds: BookEnds = {behind, onward};
