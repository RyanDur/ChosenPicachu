import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {demosAt} from '@pages/Demos/__test_support';
import {accordionsTab} from '@pages/Demos/Accordions/__test_support/accordionsTab';

describe('the fold type in the exhibit’s foot', () => {
  test('should read the chosen fold type, and read the other once it is chosen', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const row = await accordionsTab.choiceRow('fold type');

    expect(accordionsTab.readingIn(row)).toHaveTextContent('Opening one fold closes the others.');

    await accordionsTab.choose('fold type', 'Inclusive');

    expect(accordionsTab.readingIn(row)).toHaveTextContent('Opening one fold leaves the others as they are.');
  });

  test('should have its name written once in its row', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const row = await accordionsTab.choiceRow('fold type');

    expect(accordionsTab.timesNamed(row, 'fold type')).toBe(1);
  });

  test('should hold its pills before its reading, so a screen reader meets the choice first', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const row = await accordionsTab.choiceRow('fold type');

    expect(outOfReadingOrder([accordionsTab.choiceIn(row, 'fold type'), accordionsTab.readingIn(row)])).toEqual([]);
  });
});
