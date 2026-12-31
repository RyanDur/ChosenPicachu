import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';

export type MovedAddress = {
  readonly stays: boolean;
  readonly whenLeaving: (show: (address: string) => ReactElement) => ReactElement | null;
};

export const movedAddress = (address: Maybe<string>): MovedAddress => ({
  stays: address.isNothing,
  whenLeaving: show => address.map(show).orNull()
});
