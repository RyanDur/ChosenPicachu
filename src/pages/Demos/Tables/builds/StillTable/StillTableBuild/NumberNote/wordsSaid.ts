import {Maybe, nothing} from '@ryandur/sand';

export type WordsSaid = {readonly saidOr: (asking: string) => string};

const of = (said: Maybe<string>): WordsSaid => ({saidOr: asking => said.orElse(asking)});

export const wordsSaid = {of, noneYet: of(nothing())};
