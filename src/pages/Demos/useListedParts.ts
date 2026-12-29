import {PartsGroup} from './partsListed';
import {tabParts} from './tabParts';
import {useShownTab} from './tab';

export const useListedParts = (): readonly PartsGroup[] => tabParts[useShownTab()];
