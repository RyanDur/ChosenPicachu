import {useContext} from 'react';
import {MenuChoiceContext} from './menuChoiceContext';

export const useMenuChoice = () => useContext(MenuChoiceContext);
