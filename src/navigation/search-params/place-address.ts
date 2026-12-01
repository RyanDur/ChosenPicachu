import {maybe} from '@ryandur/sand';
import {Place} from './useCarriedAddress';

export const placeAddress = ({to, heading}: Place): string => maybe(heading).map(id => `${to}#${id}`).orElse(to);
