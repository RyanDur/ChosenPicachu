import {useContext} from 'react';
import {Page, PageContext} from './pageContext';

export const usePage = (): Page => useContext(PageContext);
