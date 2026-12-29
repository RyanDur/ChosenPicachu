import {useContext} from 'react';
import {OpenFolds} from '../openFolds';

export const useOpenFolds = (): readonly string[] => useContext(OpenFolds);
