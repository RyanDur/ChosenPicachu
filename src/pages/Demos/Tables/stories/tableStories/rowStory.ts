import {TableStory} from './tableStory';

export const rowStory = {
  can: 'The trader can move a row',
  soThat: 'the periods they watch closest sit on top',
  said: 'on top without hunting for it',
  examples: [
    {
      context: 'the trader presses the grip at the start of a row',
      action: 'they drag it past the row above or below',
      outcome: 'the two rows change places.'
    },
    {
      context: 'a row at the bottom of the table',
      action: 'the trader drags it to the top',
      outcome: 'it becomes the first row. Every row can move, the first and the last included.'
    },
    {
      context: 'the trader has moved a row',
      action: 'trades keep arriving',
      outcome: 'the numbers keep changing and the row stays where the trader put it.'
    },
    {
      context: 'the trader uses a keyboard',
      action: 'they focus a row’s grip and press the up or down arrow',
      outcome: 'the row moves one place that way, and the grip keeps the focus.'
    },
    {
      context: 'a row has moved',
      action: 'the move ends',
      outcome: 'a screen reader says where it landed, such as “session moved to 1 of 5”.'
    }
  ],
  traderView: 'The live table, with rows they can move by the grip. We go through the five examples with '
    + 'them, and we watch whether they find the grip without being told. We also ask whether the periods they put '
    + 'on top stay the same through the day. What they say confirms this story or changes it before we build the '
    + 'next.'
} satisfies TableStory;
