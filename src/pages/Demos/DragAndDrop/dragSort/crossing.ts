import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {Held} from './dragSort';

type Struck = () => void;

export type PointerInBox = {readonly pointerX: number; readonly left: number; readonly width: number};

const pastAQuarter = (neighborComesFirst: boolean, {pointerX, left, width}: PointerInBox): boolean =>
  neighborComesFirst
    ? pointerX < left + width - width / 4
    : pointerX > left + width / 4;

const over = (held: Maybe<Held>, order: readonly string[]) =>
  (item: string, index: number, struck: Struck) =>
    (event: DragEvent<HTMLElement>): void => {
      held.map(({item: lifted}) => {
        if (lifted === item) {
          return;
        }
        const neighborComesFirst = index < order.indexOf(lifted);
        const {left, width} = event.currentTarget.getBoundingClientRect();
        if (pastAQuarter(neighborComesFirst, {pointerX: event.clientX, left, width})) {
          struck();
        }
      });
    };

type Crossing = {
  pastAQuarter: (neighborComesFirst: boolean, pointer: PointerInBox) => boolean;
  over: (held: Maybe<Held>, order: readonly string[]) =>
  (item: string, index: number, struck: Struck) => (event: DragEvent<HTMLElement>) => void;
};

export const crossing: Crossing = {pastAQuarter, over};
