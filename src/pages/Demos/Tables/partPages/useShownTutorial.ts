import {useLocation} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Tutorial, tableTutorials} from './tableTutorials';

export const useShownTutorial = (): Maybe<Tutorial> => tableTutorials.at(useLocation().pathname);
