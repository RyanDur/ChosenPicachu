import {useContext} from 'react';
import {maybe, Maybe} from '@ryandur/sand';
import {TimeLeft} from '@components/chess/clock';
import {OpenGameContext} from './openGameContext';

export const useTimeLeft = (): Maybe<TimeLeft> => maybe(useContext(OpenGameContext).clock).map(({left}) => left);
