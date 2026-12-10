import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {Held} from './drag-sort';

type Struck = (neighborComesFirst: boolean) => void;

export type PointerInBox = {readonly pointerX: number; readonly left: number; readonly width: number};

const pastAQuarter = (neighborComesFirst: boolean, {pointerX, left, width}: PointerInBox): boolean =>
  neighborComesFirst
    ? pointerX < left + width - width / 4
    : pointerX > left + width / 4;

const strayed = (pageY: number, startY: number, strayDistance: number, upward: boolean): boolean =>
  upward
    ? pageY < startY - strayDistance
    : pageY > startY + strayDistance;

const strayedTo = (pageY: number, startY: number, strayDistance: number, at: number): number =>
  strayed(pageY, startY, strayDistance, false) ? at + 1
    : strayed(pageY, startY, strayDistance, true) ? at - 1
      : at;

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
          struck(neighborComesFirst);
        }
      });
    };

type Crossing = {
  pastAQuarter: (neighborComesFirst: boolean, pointer: PointerInBox) => boolean;
  strayedTo: (pageY: number, startY: number, strayDistance: number, at: number) => number;
  over: (held: Maybe<Held>, order: readonly string[]) =>
  (item: string, index: number, struck: Struck) => (event: DragEvent<HTMLElement>) => void;
};

export const crossing: Crossing = {pastAQuarter, strayedTo, over};
