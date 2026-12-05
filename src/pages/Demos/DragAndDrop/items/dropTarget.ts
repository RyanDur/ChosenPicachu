import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {dragSort} from '../drag-sort';

type DropTarget = {
  acceptsTheHeld: (held: Maybe<string>) => (event: DragEvent<HTMLElement>) => void;
};

const acceptsTheHeld = (held: Maybe<string>) => (event: DragEvent<HTMLElement>): void => {
  if (dragSort.accepts(held)) event.preventDefault();
};

export const dropTarget: DropTarget = {acceptsTheHeld};
