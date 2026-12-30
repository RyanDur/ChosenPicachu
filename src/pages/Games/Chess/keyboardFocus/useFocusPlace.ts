import {RefCallback, useState} from 'react';
import {maybe} from '@ryandur/sand';

export type FocusPlace = {
  readonly keeps: RefCallback<HTMLElement>;
  readonly takesFocus: () => void;
};

export const useFocusPlace = (how?: FocusOptions): FocusPlace => {
  const [place, keeps] = useState<HTMLElement | null>(null);
  return {
    keeps,
    takesFocus: () => {
      maybe(place).map(drawn => drawn.focus(how));
    }
  };
};
