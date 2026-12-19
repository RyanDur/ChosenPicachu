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
    soThat: 'the measures they compare, for each period they look back over, are in one place',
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
    can: 'The trader can watch the market live, one period beside another',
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
    shownToTheTrader: 'The live table, with columns they can move. We go through the examples with them. We '
      + 'also ask something the sketch left open: whether their arrangement should still be there the next time '
      + 'they open the page. What they say confirms this story or changes it before we build the next.'
  },
  row: {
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
    shownToTheTrader: 'The live table, with rows they can move by the grip. We go through the five examples with '
      + 'them, and we watch whether they find the grip without being told. We also ask whether the periods they put '
      + 'on top stay the same through the day. What they say confirms this story or changes it before we build the '
      + 'next.'
  },
  menu: {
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
    shownToTheTrader: 'The live table, with a menu on each measure. We go through the five examples with them. We '
      + 'watch what they do when a row they are reading changes places as the numbers change. We also ask which '
      + 'measures they order the rows by most. What they say confirms this story or changes it before we build the '
      + 'next.'
  },
  resize: {
    can: 'The trader can widen a column',
    soThat: 'they can read every price to the cent',
    said: 'can’t read them to the cent',
    examples: [
      {
        context: 'the trader doesn’t need a column, and wants its room for one they do',
        action: 'the trader drags the handle at the end of that column’s header toward its start',
        outcome: 'the column narrows as they drag, and the column beside it takes the room, so a price too long for '
          + 'that column shows to the cent.'
      },
      {
        context: 'the trader is widening a column',
        action: 'the column grows',
        outcome: 'the column beside it narrows by the same amount, and the table stays the width it was.'
      },
      {
        context: 'a column is as narrow as it can go, with its name and the buttons in its header still whole',
        action: 'the trader keeps narrowing it',
        outcome: 'it stays at that width.'
      },
      {
        context: 'the trader uses a keyboard',
        action: 'they focus a column’s handle and press the right or left arrow',
        outcome: 'the column widens or narrows by two hundredths of the table’s width.'
      },
      {
        context: 'the trader has resized a column',
        action: 'they let go of the handle',
        outcome: 'a screen reader says the new width, such as “vwap resized to 19%”.'
      }
    ],
    shownToTheTrader: 'The finished table, at the trader’s own desk. We go through the five examples with them, and '
      + 'then the six stories in order. Last we go back to what they told us about the prices, and ask whether they '
      + 'can now read every price to the cent. What they say confirms the feature, or becomes the next story.'
  }
} satisfies Record<string, TableStory>;
