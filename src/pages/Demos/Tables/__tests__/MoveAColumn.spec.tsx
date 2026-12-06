import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {appAddress} from '@__test_support/address';
import {demosAt} from '@pages/Demos/__test_support';
import {storyBuilt} from '../__test_support';

const moveAColumn = demosAt('tables/column', '?demos-world=react');

describe('the story part 6 builds', () => {
  const theStory = 'The trader can move a column';

  test('should open the part on the story, before anything else under the part’s head', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.firstUnderThePartHead('Move a column')).toBe(theStory);
  });

  test('should name the card by the story as its heading, with the trader’s words', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.card(theStory)).toEqual([
      'The story this part builds',
      theStory,
      'so that the measures they compare sit beside each other.',
      'The trader said: “never next to each other”'
    ]);
  });

  test('should say how we will know it is done before it gives the examples', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.howWeWillKnow()).toEqual([
      'How we will know it is done',
      'Before we build, we ask the trader how we will know this story is done, and write down a few examples we can '
        + 'check.',
      'the examples'
    ]);
  });

  test('should link its examples to the z-index part that teaches a story’s confirmation', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    await storyBuilt.followFromTheExamples('examples');

    expect(await appAddress.movedOnFrom(moveAColumn))
      .toBe(demosAt('z-index/lets-build-this-feature', '?demos-world=react'));
  });

  test('should write five examples, each a given, a when and a then, in the board’s words', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.examples()).toEqual([
      [
        'Given the trader presses the header of a column',
        'When they drag it past the column beside it',
        'Then the two change places, in the header and in every row.'
      ],
      [
        'Given trades keep arriving',
        'When the trader is moving a column',
        'Then the numbers keep changing and the column stays where the trader has put it.'
      ],
      [
        'Given the trader uses a keyboard',
        'When they focus a column’s header and press the left or right arrow',
        'Then the column moves one place that way.'
      ],
      [
        'Given a column has moved',
        'When the move ends',
        'Then a screen reader says where it landed, such as “buys moved to column 2 of 7”.'
      ],
      [
        'Given the first column or the last',
        'When the trader tries to move it',
        'Then it stays, so the table keeps its edges.'
      ]
    ]);
  });

  test('should say what we put in front of the trader, and what their answer decides', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.whatWePutInFrontOfTheTrader()).toEqual([
      'What we put in front of the trader',
      'The live table, with columns they can move. We go through the five examples with them. We also ask '
        + 'something the sketch left open: whether their arrangement should still be there the next time they open '
        + 'the page. What they say confirms this story or changes it before we build the next.'
    ]);
  });

  test('should end the part on what we put in front of the trader', async () => {
    tradeHistoryKeepsQuiet();
    render(<TestApp at={moveAColumn}/>);

    expect(await storyBuilt.lastInThePart('Move a column')).toBe('What we put in front of the trader');
  });

  test('should put the story and its examples before the table, and what we put in front of the trader after it',
    async () => {
      tradeHistoryKeepsQuiet();
      render(<TestApp at={moveAColumn}/>);

      expect(await storyBuilt.inOrderAround('A column the trader can move', theStory)).toEqual([
        theStory,
        'How we will know it is done',
        'A column the trader can move',
        'What we put in front of the trader'
      ]);
    });
});
