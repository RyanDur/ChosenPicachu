import {ReactElement} from 'react';
import {Maybe} from '@ryandur/sand';

export type ReaderDestination = {
  readonly stays: boolean;
  readonly whenLeaving: (show: (address: string) => ReactElement) => ReactElement | null;
};

export const readerDestination = (address: Maybe<string>): ReaderDestination => ({
  stays: address.isNothing,
  whenLeaving: show => address.map(show).orNull()
});
