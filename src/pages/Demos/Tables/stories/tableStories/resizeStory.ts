import {TableStory} from './tableStory';

export const resizeStory = {
  can: 'The trader can widen a column',
  soThat: 'they can read every price to the cent',
  said: 'can’t read them to the cent',
  examples: [
    {
      context: 'the trader doesn’t need a column, and wants its room for one they do',
      action: 'the trader drags the handle at the end of that column’s header toward its start',
      outcome: 'the column narrows as they drag, and the column beside it takes the room, so a price that '
        + 'was cut off there shows to the cent.'
    },
    {
      context: 'the trader is widening a column',
      action: 'the column grows',
      outcome: 'the column beside it narrows by the same amount, and the table stays the width it was.'
    },
    {
      context: 'a column is as narrow as it can go, with every button in it still whole',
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
  traderView: 'The finished table, at the trader’s own desk. We go through the five examples with them, and '
    + 'then the six stories in order. Last we go back to what they told us about the prices, and ask whether they '
    + 'can now read every price to the cent. What they say confirms the feature, or becomes the next story.'
} satisfies TableStory;
