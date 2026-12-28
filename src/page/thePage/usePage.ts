import {useContext} from 'react';
import {Page, ThePage} from './thePage';

export const usePage = (): Page => useContext(ThePage);
