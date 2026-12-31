import {matchOn} from '@ryandur/sand';
import {opponentChoice} from './opponentChoice';

export const matchOpponent = matchOn([...opponentChoice.all]);
