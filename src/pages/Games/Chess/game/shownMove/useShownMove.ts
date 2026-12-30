import {useContext} from 'react';
import {ShownMoveContext} from './shownMoveContext';

export const useShownMove = () => useContext(ShownMoveContext);
