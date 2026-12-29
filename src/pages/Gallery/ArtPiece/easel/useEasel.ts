import {useContext} from 'react';
import {EaselContext} from './easelContext';

export const useEasel = () => useContext(EaselContext);
