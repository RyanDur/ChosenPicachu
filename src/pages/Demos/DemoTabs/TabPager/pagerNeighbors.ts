import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';
import {demoTab, Tabs} from '@pages/Demos/tab';

type Draw = (tab: Tabs) => ReactElement;

export type PagerNeighbors = {
  readonly currentPlace: 'previous' | 'current' | 'next';
  readonly whenPrevious: (draw: Draw) => ReactElement | null;
  readonly whenNext: (draw: Draw) => ReactElement | null;
};

const placeBetween = (previous: Maybe<Tabs>, next: Maybe<Tabs>): PagerNeighbors['currentPlace'] =>
  next.either(() => previous.either(() => 'current', () => 'previous'), () => 'next');

export const pagerNeighbors = (tab: Tabs): PagerNeighbors => {
  const previous = demoTab.previous(tab);
  const next = demoTab.next(tab);
  return {
    currentPlace: placeBetween(previous, next),
    whenPrevious: draw => previous.map(draw).orNull(),
    whenNext: draw => next.map(draw).orNull()
  };
};
