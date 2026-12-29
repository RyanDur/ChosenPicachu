import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';

export type MomentConcerns = Maybe<string>;

const noConcerns: MomentConcerns = nothing();

export const MomentConcernsContext = createContext<MomentConcerns>(noConcerns);
