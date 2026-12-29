import * as schema from 'schemawax';
import {retiring} from '../retiring';
import {movers} from '../movers';

export const retiredChoices = movers.reduce(
  (all, mover) => all.and(mover.retired), retiring({
    side: schema.string, align: schema.string, 'demos-side': schema.string, 'demos-align': schema.string,
    track: schema.string, 'demos-track': schema.string
  }));
