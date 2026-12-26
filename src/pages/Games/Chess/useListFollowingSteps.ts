import {SyntheticEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {usePagePaints} from '@page';
import {movesInTheList} from './movesInTheList';

type FollowsTheStep = (event: SyntheticEvent<HTMLElement>) => void;

export const useListFollowingSteps = (): FollowsTheStep => {
  const paints = usePagePaints();
  return ({currentTarget: chess, target}) => {
    maybe(target instanceof Element ? target : undefined)
      .mBind(pressed => maybe(pressed.closest('.move-slider, .move-arrow')))
      .mBind(control =>
        maybe(control instanceof HTMLInputElement || control instanceof HTMLButtonElement ? control : undefined))
      .map(({value}) =>
        paints.requestAnimationFrame(() => movesInTheList.bringsIntoView(chess, Number(value))));
  };
};
