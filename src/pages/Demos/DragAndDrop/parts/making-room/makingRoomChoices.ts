import type {Choice} from '@components/PillGlider';
import {MakingRoom, makingRoomSetting} from './makingRoomSetting';

const words: Record<MakingRoom, string> = {drop: 'on the drop', hover: 'as we hover'};

export const makingRoomChoices: Choice<MakingRoom>[] =
  makingRoomSetting.choices.map(room => ({words: words[room], value: room}));
