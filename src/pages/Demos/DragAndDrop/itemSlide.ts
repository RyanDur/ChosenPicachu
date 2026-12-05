import {CSSProperties} from 'react';
import {SlideStarts, slideStarts} from './slide-starts';

type ItemSlide = {
  readonly className: () => string;
  readonly startingStyle: () => CSSProperties;
};

export const itemSlide = (starts: SlideStarts, item: string): ItemSlide => {
  const underway = slideStarts.underway(starts, item);
  return {
    className: () => underway.map(({again}) => again ? 'sliding-in-again' : 'sliding-in').orElse(''),
    startingStyle: () => underway.map(({places}): CSSProperties => ({'--starts-places-right': places})).orElse({})
  };
};
