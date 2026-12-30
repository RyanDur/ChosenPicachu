import {createContext} from 'react';
import {Maybe, nothing} from '@ryandur/sand';
import {ReaderChoices} from '../readerChoices';

export const ReaderChoicesContext = createContext<Maybe<ReaderChoices>>(nothing());
