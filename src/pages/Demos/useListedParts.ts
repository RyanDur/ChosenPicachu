import {PartsGroup} from './partsListed';
import {tabParts} from './tabParts';
import {useShownTopic} from './useShownTopic';

export const useListedParts = (): readonly PartsGroup[] => tabParts[useShownTopic()];
