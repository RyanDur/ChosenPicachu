import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {accordionsTab} from '@pages/Demos/Accordions/__test_support/accordionsTab';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {headingsOver} from '@__test_support/headingsOver';

const maxHeightGuess = 'accordions/the-max-height-guess';
const chosen = '?demos-fold-type=inclusive&demos-fold-motion=drawer';
const everyPart = (choices: string) => [
  `${demosAt('accordions', choices)}#html-alone-heading`,
  demosAt('accordions/a-box-remembers-the-fold', choices),
  demosAt('accordions/the-max-height-guess', choices),
  demosAt('accordions/the-measured-height', choices),
  demosAt('accordions/what-the-platform-gives-now', choices),
  demosAt('accordions/how-a-sliding-fold-moves', choices)
];

describe('the accordions parts panel', () => {
  test('should count the accordions tab’s parts alone, with no time', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    expect(await demosPage.findSays('Six parts')).toBeInTheDocument();
  });

  test('should count the parts on a part’s page alone, with no time', async () => {
    render(<TestApp at={demosAt(maxHeightGuess)}/>);

    expect(await accordionsTab.size()).toBeInTheDocument();
  });

  test('should hold the six parts beside a part, as the tab does', async () => {
    render(<TestApp at={demosAt(maxHeightGuess)}/>);

    const panel = await partsPanel.find();

    expect(accordionsTab.titlesIn(panel)).toEqual(['An accordion in HTML alone',
      'A box remembers the fold, and a rule reads it', 'The max-height guess', 'The measured height',
      'What the platform gives now', 'How a sliding fold moves']);
  });

  test('should mark the part the reader is on as the current page', async () => {
    render(<TestApp at={demosAt(maxHeightGuess)}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.currentIn(panel)).toHaveAccessibleName('The max-height guess');
  });

  test('should lead from a part’s page to every part, with the reader’s choices carried', async () => {
    render(<TestApp at={demosAt(maxHeightGuess, chosen)}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.addressesIn(panel)).toEqual(everyPart(chosen));
  });

  test('should carry the fold type a reader chooses on a part’s page to every part', async () => {
    render(<TestApp at={demosAt('accordions/the-measured-height')}/>);

    await accordionsTab.choose('fold type', 'Inclusive');

    expect(partsPanel.addressesIn(await partsPanel.find())).toEqual(everyPart('?demos-fold-type=inclusive'));
  });

  test('should list the parts once on a part’s page, beside the part', async () => {
    render(<TestApp at={demosAt(maxHeightGuess)}/>);

    await partsPanel.find();

    expect(demosPage.entriesLinking(/An accordion in HTML alone$/)).toHaveLength(1);
  });

  test('should come before a part’s introduction and its first exhibit', async () => {
    render(<TestApp at={demosAt('accordions/the-measured-height')}/>);

    const introduction = explanation.opener(await explanation.part('The measured height'));
    const panel = await partsPanel.find();
    const exhibit = await accordionsTab.measuredByScript();

    expect(outOfReadingOrder([panel, introduction, exhibit])).toEqual([]);
  });

  test('should leave a part’s exhibit under the part’s own title, not under the parts', async () => {
    render(<TestApp at={demosAt(maxHeightGuess)}/>);

    expect(headingsOver.nearest(await accordionsTab.firstFigure())).toBe('The max-height guess');
  });
});
