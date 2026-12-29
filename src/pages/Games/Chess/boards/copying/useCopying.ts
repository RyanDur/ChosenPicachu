import {useContext} from 'react';
import {CopyingContext} from './copyingContext';

export const useCopying = () => useContext(CopyingContext);
