import {TableStory} from './tableStory';

export const menuStory = {
  can: 'The trader can order the rows by any measure, largest or smallest first, and go back to their own order',
  soThat: 'what matters most right now rises to the top',
  said: 'changes through the day',
  examples: [
    {
      context: 'the trader opens the menu in the header of a measure',
      action: 'they choose descending',
      outcome: 'the row with the largest number in that measure is on top, and the header shows which way the rows are '
        + 'ordered.'
    },
    {
      context: 'the rows are ordered by a measure',
      action: 'trades arrive and the numbers change',
      outcome: 'the rows change places to stay in order.'
    },
    {
      context: 'the trader arranged the rows by hand, then ordered them by a measure',
      action: 'they choose reset',
      outcome: 'the rows go back to the order the trader arranged.'
    },
    {
      context: 'the rows are ordered by a measure',
      action: 'the trader moves a row by its grip',
      outcome: 'the ordering by the measure ends, and the other rows stay where they were showing.'
    },
    {
      context: 'the trader uses a screen reader',
      action: 'they order the rows by volume, largest first',
      outcome: 'it says “volume sorted descending”, and the header says the column is sorted that way.'
    }
  ],
  traderView: 'The live table, with a menu on each measure. We go through the five examples with them. We '
    + 'watch what they do when a row they are reading changes places as the numbers change. We also ask which '
    + 'measures they order the rows by most. What they say confirms this story or changes it before we build the '
    + 'next.'
} satisfies TableStory;
