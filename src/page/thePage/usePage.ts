import {useContext} from 'react';
import {Page, ThePage} from './ThePage';

export const usePage = (): Page => useContext(ThePage);
