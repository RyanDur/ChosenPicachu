import {DragEvent} from 'react';
import {Maybe} from '@ryandur/sand';
import {dragSort} from '../drag-sort';

export const acceptTheHeld = (held: Maybe<string>) => (event: DragEvent<HTMLElement>): void => {
  if (dragSort.accepts(held)) event.preventDefault();
};
