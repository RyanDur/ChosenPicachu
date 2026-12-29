import {useContext} from 'react';
import {PageNameContext} from './pageNameContext';

export const usePageName = (): string => useContext(PageNameContext);
