import {DemoTopics} from './demo-topics';
import {demoTab} from './demo-tab';
import type {Beside, Onward} from './PartFoot';

export type LaterTopic = Exclude<DemoTopics, DemoTopics.accordions>;

const behind = (topic: LaterTopic): Beside =>
  ({kind: 'tab', topic: demoTab.previous(topic).orElse(DemoTopics.accordions)});

const onward = (topic: DemoTopics): Onward =>
  demoTab.next(topic).map((next): Onward => ({kind: 'tab', topic: next})).orElse({kind: 'last-part-said'});

type BookEnds = {
  behind: (topic: LaterTopic) => Beside;
  onward: (topic: DemoTopics) => Onward;
};

export const bookEnds: BookEnds = {behind, onward};
