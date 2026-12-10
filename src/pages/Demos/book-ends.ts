import {Maybe} from '@ryandur/sand';
import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import type {Ahead, Behind, Beside, Onward} from './PartFoot';

const behind = (topic: DemoTopics, partBefore: Maybe<Beside>): Behind => {
  const before = partBefore.or(() => demoTab.previous(topic).map((previous): Beside => ({kind: 'tab', topic: previous})));
  return {whenThere: show => before.map(show).orElse(null)};
};

const lastPartSaid: Onward = {kind: 'last-part-said'};

const onward = (topic: DemoTopics, partAfter: Maybe<Beside>): Ahead => {
  const after = partAfter.or(() => demoTab.next(topic).map((next): Beside => ({kind: 'tab', topic: next})))
    .map((beside): Onward => beside).orElse(lastPartSaid);
  return {whenThere: show => show(after)};
};

type BookEnds = {
  behind: (topic: DemoTopics, partBefore: Maybe<Beside>) => Behind;
  onward: (topic: DemoTopics, partAfter: Maybe<Beside>) => Ahead;
};

export const bookEnds: BookEnds = {behind, onward};
