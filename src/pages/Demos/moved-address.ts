import {ReactElement} from 'react';
import {Path} from 'react-router';
import {Maybe} from '@ryandur/sand';

export type MovedAddress = {
  readonly whenMoved: (show: (place: Path) => ReactElement) => ReactElement | null;
};

export const movedAddress = (place: Maybe<Path>): MovedAddress => ({
  whenMoved: show => place.map(show).orNull()
});
