import {useExhibitStep} from '@pages/Demos/Recipe';
import {makingRoomSetting} from './makingRoomSetting';
import {makingRoomChoices} from './makingRoomChoices';

export const useMakingRoom = () => useExhibitStep(makingRoomSetting.key, makingRoomChoices, 'hover');
