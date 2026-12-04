export type TableStory = {
  can: string;
  soThat: string;
  said: string;
};

export const tableStories = {
  'the-still-table': {
    can: 'The trader can read the market in a table',
    soThat: 'the measures they compare for each lookback, the period they look back over, are in one place',
    said: 'always comparing the same few things'
  },
  'the-live-table-and-the-store': {
    can: 'The trader can watch the market live, one lookback beside another',
    soThat: 'the numbers stay current without a single refresh',
    said: 'the numbers are old'
  },
  column: {
    can: 'The trader can move a column',
    soThat: 'the measures they compare sit beside each other',
    said: 'never next to each other'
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
