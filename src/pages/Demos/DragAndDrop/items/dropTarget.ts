import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {dragSort, Held} from '../drag-sort';

type DropTarget = {
  acceptsTheHeld: (held: Maybe<Held>) => (event: DragEvent<HTMLElement>) => void;
};

const acceptsTheHeld = (held: Maybe<Held>) => (event: DragEvent<HTMLElement>): void => {
  if (dragSort.accepts(held)) event.preventDefault();
};

export const dropTarget: DropTarget = {acceptsTheHeld};
