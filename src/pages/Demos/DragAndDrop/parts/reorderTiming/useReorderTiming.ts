import {useExhibitStep} from '@pages/Demos/Recipe';
import {reorderTimingSetting} from './reorderTimingSetting';
import {reorderTimingChoices} from './reorderTimingChoices';

export const useReorderTiming = () => useExhibitStep(reorderTimingSetting.key, reorderTimingChoices, 'hover');
