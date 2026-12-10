import {useContext} from 'react';
import {letterLook} from './letterLook';

export const useLetterLook = (): string => useContext(letterLook);
