import {render} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt, dials} from '@pages/Demos/__test_support';
import {tablesTab, tableStories} from '@pages/Demos/Tables/__test_support';

const theSlicesPage = demosAt('tables/the-slices', '?demos-world=vanilla');

describe('the stories the table is sliced into', () => {
  test('the slices’ page should tell six stories in order, each with why the trader wants it and what they said',
    async () => {
      render(<TestApp at={theSlicesPage}/>);

      await tablesTab.place();

      expect(tableStories.cards()).toEqual([
        ['Story 1', 'The trader can read the market in a table',
          'so that the measures they compare for each lookback, the period they look back over, are in one place.',
          'The trader said: “always comparing the same few things”', 'Part 4 builds this story'],
        ['Story 2', 'The trader can watch the market live, one lookback beside another',
          'so that the numbers stay current without a single refresh.',
          'The trader said: “the numbers are old”', 'Part 5 builds this story'],
        ['Story 3', 'The trader can move a column',
          'so that the measures they compare sit beside each other.',
          'The trader said: “never next to each other”', 'Part 6 builds this story'],
        ['Story 4', 'The trader can move a row',
          'so that the periods they watch closest sit on top.',
          'The trader said: “on top without hunting for it”', 'Part 7 builds this story'],
        ['Story 5', 'The trader can order the rows by any measure, largest or smallest first, '
          + 'and go back to their own order',
        'so that what matters most right now rises to the top.',
        'The trader said: “changes through the day”', 'Part 8 builds this story'],
        ['Story 6', 'The trader can widen a column',
          'so that they can read every price to the cent.',
          'The trader said: “can’t read them to the cent”', 'Part 9 builds this story']
      ]);
    });

  test('each story should be headed at the whole story’s level, so a reader can find it by heading', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.headings()).toEqual([
      'The trader can read the market in a table',
      'The trader can watch the market live, one lookback beside another',
      'The trader can move a column',
      'The trader can move a row',
      'The trader can order the rows by any measure, largest or smallest first, and go back to their own order',
      'The trader can widen a column'
    ]);
  });

  test('a story card should give why the trader wants it and what they said as paragraphs of their own', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphsOf(1)).toEqual(['Story 1',
      'so that the measures they compare for each lookback, the period they look back over, are in one place.',
      'The trader said: “always comparing the same few things”']);
  });

  test('the first story should take the reader to part 4, Read the market in a table, on the build they chose',
    async () => {
      render(<TestApp at={theSlicesPage}/>);
      await tablesTab.place();

      await tableStories.followToItsPart(1);

      expect(await demoPage.findTitle('Read the market in a table')).toBeVisible();
      expect(await dials.choice('world', 'Vanilla')).toBeChecked();
    });

  test('the second story should take the reader to part 5, Watch the market live, on the build they chose',
    async () => {
      render(<TestApp at={theSlicesPage}/>);
      await tablesTab.place();

      await tableStories.followToItsPart(2);

      expect(await demoPage.findTitle('Watch the market live')).toBeVisible();
      expect(await dials.choice('world', 'Vanilla')).toBeChecked();
    });

  test('the third story should take the reader to part 6, Move a column, on the build they chose', async () => {
    render(<TestApp at={theSlicesPage}/>);
    await tablesTab.place();

    await tableStories.followToItsPart(3);

    expect(await demoPage.findTitle('Move a column')).toBeVisible();
    expect(await dials.choice('world', 'Vanilla')).toBeChecked();
  });

  test('the fourth story should take the reader to part 7, Move a row, on the build they chose', async () => {
    render(<TestApp at={theSlicesPage}/>);
    await tablesTab.place();

    await tableStories.followToItsPart(4);

    expect(await demoPage.findTitle('Move a row')).toBeVisible();
    expect(await dials.choice('world', 'Vanilla')).toBeChecked();
  });

  test('the fifth story should take the reader to part 8, Order the rows by a measure, on the build they chose',
    async () => {
      render(<TestApp at={theSlicesPage}/>);
      await tablesTab.place();

      await tableStories.followToItsPart(5);

      expect(await demoPage.findTitle('Order the rows by a measure')).toBeVisible();
      expect(await dials.choice('world', 'Vanilla')).toBeChecked();
    });

  test('the sixth story should take the reader to part 9, Widen a column, on the build they chose', async () => {
    render(<TestApp at={theSlicesPage}/>);
    await tablesTab.place();

    await tableStories.followToItsPart(6);

    expect(await demoPage.findTitle('Widen a column')).toBeVisible();
    expect(await dials.choice('world', 'Vanilla')).toBeChecked();
  });

  test('the story for the whole feature should come before the six', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.wholeStory()).toHaveTextContent('The trader can watch the live market over the lookbacks they '
      + 'arrange, so that what they compare sits side by side, and what matters most sits on top.');
    expect(tableStories.wholeStoryAndCardsInOrder()).toEqual(['The story', 'the stories']);
  });

  test('the word story should take the reader to the z-index part that teaches it', async () => {
    render(<TestApp at={theSlicesPage}/>);
    await tablesTab.place();

    await userEvent.click(demoPage.signpost('story'));

    expect(await demoPage.findTitle('Let’s build this feature')).toBeVisible();
  });

  test('the slices’ page should open on what a story says', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphs()).toContain('A story says what a person will be able to do, and why they want it.');
  });

  test('before the cards, the slices’ page should name the parts that build the six stories', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphs()).toContainEqual(
      expect.stringMatching(/ Parts 4 to 9 of this tab build them, one story to a part\.$/));
  });

  test('the exercise should name the parts that build the six stories as one interpretation', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphs()).toContainEqual(
      expect.stringMatching(/ The table that parts 4 to 9 build is my interpretation of it, /));
  });

  test('after the cards, the slices’ page should say stories 4 and 5 answer the same need', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphs()).toContainEqual(
      expect.stringMatching(/^Stories 4 and 5 answer the same need: what matters most on top\. /));
  });

  test('after the cards, the slices’ page should say how each story ends, against the trader’s wish not to wait',
    async () => {
      render(<TestApp at={theSlicesPage}/>);

      await tablesTab.place();

      expect(tableStories.paragraphs()).toContainEqual(expect.stringMatching(new RegExp(
        '^Each story ends the same way\\. '
        + 'We put the table in front of the trader, and what they say confirms the story or changes the next one\\. '
        + '.*“when I change something, I don’t want to wait for it\\.”$')));
    });

  test('the slices’ page should offer the exercise last, after the cards', async () => {
    render(<TestApp at={theSlicesPage}/>);

    await tablesTab.place();

    expect(tableStories.paragraphs().pop())
      .toMatch(/^If you want the exercise, stop here and build the story yourself first\. /);
  });
});
