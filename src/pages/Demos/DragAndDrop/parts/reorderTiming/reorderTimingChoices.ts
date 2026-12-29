import type {Choice} from '@components/PillGlider';
import {ReorderTiming, reorderTimingSetting} from './reorderTimingSetting';

const words: Record<ReorderTiming, string> = {drop: 'on the drop', hover: 'as we hover'};

export const reorderTimingChoices: Choice<ReorderTiming>[] =
  reorderTimingSetting.choices.map(room => ({words: words[room], value: room}));
