import {TableStory} from './tableStory';

export const liveTableStory = {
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
  traderView: 'The same table, now moving. We go through the examples with them. We also ask '
    + 'something the sketch left open: what it is like when a number changes while they are '
    + 'reading it. What they say confirms this story or changes it before we build the next.'
} satisfies TableStory;
