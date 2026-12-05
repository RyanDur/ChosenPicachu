import {retiring} from './retiring';
import {movers} from './movers';

export const retiredChoices = movers.reduce(
  (all, mover) => all.and(mover.retired), retiring(['side', 'align', 'demos-side', 'demos-align']));
