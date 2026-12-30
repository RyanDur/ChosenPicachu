import {Maybe, nothing} from '@ryandur/sand';

export type SpokenWords = {readonly saidOr: (asking: string) => string};

const of = (said: Maybe<string>): SpokenWords => ({saidOr: asking => said.orElse(asking)});

export const spokenWords = {of, noneYet: of(nothing())};
