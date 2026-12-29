import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';
import {ReaderChoices} from './choicesMessage';

export const ReaderChoicesContext = createContext<Maybe<ReaderChoices>>(nothing());
