import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {HeldItem} from './dragSort';

type CrossingHandler = () => void;

export type PointerPlacement = {readonly pointerX: number; readonly left: number; readonly width: number};

const pastAQuarter = (neighborComesFirst: boolean, {pointerX, left, width}: PointerPlacement): boolean =>
  neighborComesFirst
    ? pointerX < left + width - width / 4
    : pointerX > left + width / 4;

const over = (held: Maybe<HeldItem>, order: readonly string[]) =>
  (item: string, index: number, onCrossed: CrossingHandler) =>
    (event: DragEvent<HTMLElement>): void => {
      held.map(({item: lifted}) => {
        if (lifted === item) {
          return;
        }
        const neighborComesFirst = index < order.indexOf(lifted);
        const {left, width} = event.currentTarget.getBoundingClientRect();
        if (pastAQuarter(neighborComesFirst, {pointerX: event.clientX, left, width})) {
          onCrossed();
        }
      });
    };

type Crossing = {
  pastAQuarter: (neighborComesFirst: boolean, pointer: PointerPlacement) => boolean;
  over: (held: Maybe<HeldItem>, order: readonly string[]) =>
  (item: string, index: number, onCrossed: CrossingHandler) => (event: DragEvent<HTMLElement>) => void;
};

export const crossing: Crossing = {pastAQuarter, over};
