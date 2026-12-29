import {useContext} from 'react';
import {ExhibitRank, ExhibitRankContext} from './exhibitRankContext';

export const useExhibitRank = (): ExhibitRank => useContext(ExhibitRankContext);
