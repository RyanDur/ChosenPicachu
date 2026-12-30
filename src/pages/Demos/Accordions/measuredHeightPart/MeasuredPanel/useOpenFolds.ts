import {useContext} from 'react';
import {OpenFolds} from '../foldRules';
import {OpenFoldsContext} from '../openFoldsContext';

export const useOpenFolds = (): OpenFolds => useContext(OpenFoldsContext);
