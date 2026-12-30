import type {Choice} from '@components/PillGlider';
import {ReorderTiming, reorderTimingSetting} from './reorderTimingSetting';

const words: Record<ReorderTiming, string> = {drop: 'on the drop', hover: 'as we hover'};

export const reorderTimingChoices: Choice<ReorderTiming>[] =
  reorderTimingSetting.choices.map(timing => ({words: words[timing], value: timing}));
