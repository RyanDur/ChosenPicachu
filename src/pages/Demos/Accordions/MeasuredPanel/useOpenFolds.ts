import {useContext} from 'react';
import {OpenFolds, OpenFoldsContext} from '../openFoldsContext';

export const useOpenFolds = (): OpenFolds => useContext(OpenFoldsContext);
