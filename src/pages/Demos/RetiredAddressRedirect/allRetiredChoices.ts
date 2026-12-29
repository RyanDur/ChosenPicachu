import * as schema from 'schemawax';
import {retiredChoices} from '../retiredChoices';
import {tabOldLinks} from '../tabOldLinks';

export const allRetiredChoices = tabOldLinks.reduce(
  (all, oldLinks) => all.and(oldLinks.retired), retiredChoices.from({
    side: schema.string, align: schema.string, 'demos-side': schema.string, 'demos-align': schema.string,
    track: schema.string, 'demos-track': schema.string
  }));
