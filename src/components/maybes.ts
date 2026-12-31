import {Maybe} from '@ryandur/sand';

const valuesIn = <Value>(list: readonly Maybe<Value>[]): readonly Value[] =>
  list.flatMap(held => held.map((value): readonly Value[] => [value]).orElse([]));

export const maybes = {valuesIn};
