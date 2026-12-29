import {useContext} from 'react';
import {WordsSaid} from '../wordsSaid';
import {TheWordsSaid} from '../theWordsSaid';

export const useWordsSaid = (): WordsSaid => useContext(TheWordsSaid);
