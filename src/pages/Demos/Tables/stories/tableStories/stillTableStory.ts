import {TableStory} from './tableStory';

export const stillTableStory = {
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
  traderView: 'A table with their periods and their measures, holding numbers that do not move yet. We go '
    + 'through the examples with them. We also ask two things the sketch chose for them: whether these are the '
    + 'measures they compare, and whether these are the periods they look back over. What they say confirms this '
    + 'story or changes it before we build the next.'
} satisfies TableStory;
