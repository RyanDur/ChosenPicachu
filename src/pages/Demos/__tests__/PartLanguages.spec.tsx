import {render, within} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {demosAt, partsIndex} from '@pages/Demos/__test_support';

const filledMarkMeans = 'A filled mark means the part uses that language.';

describe('the languages each part uses, in the parts list', () => {
  test('should say the measured height uses HTML, CSS and JavaScript', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(within(partsIndex.entryOf(index, 'The measured height')).getByText('Uses HTML, CSS and JavaScript.'))
      .toBeInTheDocument();
  });

  test('should say an accordion in HTML alone uses HTML', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(within(partsIndex.entryOf(index, 'An accordion in HTML alone')).getByText('Uses HTML.')).toBeInTheDocument();
  });

  test('should say what a filled mark means after the last part', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(outOfReadingOrder([
      within(index).getByRole('link', {name: 'How a sliding fold moves'}),
      within(index).getByText(filledMarkMeans)
    ])).toEqual([]);
  });

  test('should say no part of the tables tab uses a language', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const index = await partsIndex.find();

    expect(index).not.toHaveTextContent(/Uses|A filled mark/);
  });
});
