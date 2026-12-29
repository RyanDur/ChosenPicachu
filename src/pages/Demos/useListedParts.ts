import {PartsGroup} from './partsListed';
import {tabParts} from './tabParts';
import {useShownTab} from './useShownTab';

export const useListedParts = (): readonly PartsGroup[] => tabParts[useShownTab()];
