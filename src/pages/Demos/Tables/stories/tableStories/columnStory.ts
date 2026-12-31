import {TableStory} from './tableStory';

export const columnStory = {
  can: 'The trader can move a column',
  soThat: 'the measures they compare sit beside each other',
  said: 'never next to each other',
  examples: [
    {
      context: 'the trader presses the header of a column',
      action: 'they drag it past the column beside it',
      outcome: 'the two change places, in the header and in every row.'
    },
    {
      context: 'trades keep arriving',
      action: 'the trader is moving a column',
      outcome: 'the numbers keep changing and the column stays where the trader has put it.'
    },
    {
      context: 'the trader uses a keyboard',
      action: 'they focus a column’s header and press the left or right arrow',
      outcome: 'the column moves one place that way.'
    },
    {
      context: 'a column has moved',
      action: 'the move ends',
      outcome: 'a screen reader says where it landed, such as “buys moved to column 2 of 7”.'
    },
    {
      context: 'the first column or the last',
      action: 'the trader tries to move it',
      outcome: 'it stays, so the table keeps its edges.'
    }
  ],
  traderView: 'The live table, with columns they can move. We go through the examples with them. We '
    + 'also ask something the sketch left open: whether their arrangement should still be there the next time '
    + 'they open the page. What they say confirms this story or changes it before we build the next.'
} satisfies TableStory;
