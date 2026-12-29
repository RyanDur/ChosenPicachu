import {RefCallback, useState} from 'react';
import {maybe} from '@ryandur/sand';

export type PlaceForTheFocus = {
  readonly keeps: RefCallback<HTMLElement>;
  readonly takesTheFocus: () => void;
};

export const usePlaceForTheFocus = (how?: FocusOptions): PlaceForTheFocus => {
  const [place, keeps] = useState<HTMLElement | null>(null);
  return {
    keeps,
    takesTheFocus: () => {
      maybe(place).map(drawn => drawn.focus(how));
    }
  };
};
