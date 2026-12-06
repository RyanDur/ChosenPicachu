export type Example = {
  context: string;
  action: string;
  outcome: string;
};

export type TableStory = {
  can: string;
  soThat: string;
  said: string;
  examples?: readonly Example[];
  shownToTheTrader?: string;
};

export const tableStories = {
  'the-still-table': {
    can: 'The trader can read the market in a table',
    soThat: 'the measures they compare for each lookback, the period they look back over, are in one place',
    said: 'always comparing the same few things',
    examples: [
      {
        context: 'the trader opens the page',
        action: 'the table shows',
        outcome: 'each measure has a column and each period has a row, with a name on both.'
      },
      {
        context: 'a number in the table becomes longer',
        action: 'the table shows it',
        outcome: 'no column changes its width.'
      },
      {
        context: 'the trader uses a screen reader',
        action: 'they move to a number',
        outcome: 'they hear its period and its measure with it.'
      }
    ],
    shownToTheTrader: 'A table with their periods and their measures, holding numbers that do not move yet. We go '
      + 'through the examples with them. We also ask two things the sketch chose for them: whether these are the '
      + 'measures they compare, and whether these are the periods they look back over. What they say confirms this '
      + 'story or changes it before we build the next.'
  },
  'the-live-table-and-the-store': {
    can: 'The trader can watch the market live, one lookback beside another',
    soThat: 'the numbers stay current without a single refresh',
    said: 'the numbers are old',
    examples: [
      {
        context: 'the trader opens the page part-way through a session',
        action: 'the table shows',
        outcome: 'it holds the recent past, not zeros.'
      },
      {
        context: 'the page is open',
        action: 'a trade arrives',
        outcome: 'every lookback that trade falls in shows new totals, with no refresh.'
      },
      {
        context: 'a trade is more than a minute older than the newest one',
        action: 'the table shows',
        outcome: '“this minute” does not count it.'
      },
      {
        context: 'a trade changed a number',
        action: 'the trader looks at it',
        outcome: 'they can see whether it went up or down.'
      },
      {
        context: 'the trader is reading a number',
        action: 'a trade arrives that does not count toward it',
        outcome: 'that number stays in its place.'
      }
    ],
    shownToTheTrader: 'The same table, now moving. We go through the examples with them. We also ask '
      + 'something the sketch left open: what it is like when a number changes while they are '
      + 'reading it. What they say confirms this story or changes it before we build the next.'
  },
  column: {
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
    shownToTheTrader: 'The live table, with columns they can move. We go through the five examples with them. We '
      + 'also ask something the sketch left open: whether their arrangement should still be there the next time '
      + 'they open the page. What they say confirms this story or changes it before we build the next.'
  },
  row: {
    can: 'The trader can move a row',
    soThat: 'the lookbacks they watch closest sit on top',
    said: 'on top without hunting for it'
  },
  menu: {
    can: 'The trader can order the rows by any measure, largest or smallest first, and go back to their own order',
    soThat: 'what matters most right now rises to the top',
    said: 'changes through the day'
  },
  resize: {
    can: 'The trader can widen a column',
    soThat: 'they can read every price to the cent',
    said: 'can’t read them to the cent'
  }
} satisfies Record<string, TableStory>;
