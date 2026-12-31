import {KeyboardEvent} from 'react';
import {not} from '@ryandur/sand';

// noinspection JSDeprecatedSymbols: WebKit ends a composition before Enter's keydown; only keyCode 229 marks it
const confirmsComposition = ({nativeEvent, keyCode}: KeyboardEvent<HTMLInputElement>): boolean =>
  nativeEvent.isComposing || keyCode === 229;

const sends = (send: (field: HTMLInputElement) => void) => (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.key === 'Enter' && not(confirmsComposition(event))) send(event.currentTarget);
};

export const enterKey = {sends};
