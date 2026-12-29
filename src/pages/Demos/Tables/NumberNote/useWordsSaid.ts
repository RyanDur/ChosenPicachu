import {useContext} from 'react';
import {WordsSaid} from '../wordsSaid';
import {WordsSaidContext} from '../wordsSaidContext';

export const useWordsSaid = (): WordsSaid => useContext(WordsSaidContext);
