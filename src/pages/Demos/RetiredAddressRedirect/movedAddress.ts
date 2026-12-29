import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';

export type MovedAddress = {
  readonly whenMoved: (show: (address: string) => ReactElement) => ReactElement | null;
};

export const movedAddress = (address: Maybe<string>): MovedAddress => ({
  whenMoved: show => address.map(show).orNull()
});
