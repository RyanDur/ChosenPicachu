import {useContext} from 'react';
import {PageTime} from './pageTime';
import {PageTimeContext} from './pageTimeContext';

export const usePageTime = (): PageTime => useContext(PageTimeContext);
