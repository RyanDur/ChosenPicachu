import {CSSProperties} from 'react';
import {SlideStarts, slideStarts} from './slide-starts';
import {slideClasses} from './slide-classes';

type ItemSlide = {
  readonly className: () => string;
  readonly startingPlace: () => CSSProperties;
};

export const itemSlide = (starts: SlideStarts, item: string): ItemSlide => {
  const underway = slideStarts.underway(starts, item);
  return {
    className: () => underway.map(({again}) => again ? slideClasses.again : slideClasses.first).orElse(''),
    startingPlace: () => underway.map(({places}): CSSProperties => ({'--starts-places-right': places})).orElse({})
  };
};
