import {isInaccessible, render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {demosAt, partsIndex} from '@pages/Demos/__test_support';

const filledMarkMeans = 'A filled mark means the part uses that language.';

describe('the languages each part uses, in the parts list', () => {
  test('should say the measured height uses HTML, CSS and JavaScript', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.entrySaying(index, 'The measured height', 'Uses HTML, CSS and JavaScript.'))
      .toBeInTheDocument();
  });

  test('should say an accordion in HTML alone uses HTML', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.entrySaying(index, 'An accordion in HTML alone', 'Uses HTML.')).toBeInTheDocument();
  });

  test('should say the max-height guess uses HTML and CSS', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.entrySaying(index, 'The max-height guess', 'Uses HTML and CSS.')).toBeInTheDocument();
  });

  test('should say how a sliding fold moves uses CSS', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.entrySaying(index, 'How a sliding fold moves', 'Uses CSS.')).toBeInTheDocument();
  });

  test('should keep the marks out of what a screen reader hears', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(isInaccessible(partsIndex.entrySaying(index, 'The measured height', 'JS'))).toBe(true);
  });

  test('should say what a filled mark means after the last part', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(outOfReadingOrder([
      partsIndex.linkIn(index, 'How a sliding fold moves'),
      partsIndex.saying(index, filledMarkMeans)
    ])).toEqual([]);
  });

  test('should keep the legend out of what a screen reader hears', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const index = await partsIndex.find();

    expect(isInaccessible(partsIndex.saying(index, filledMarkMeans))).toBe(true);
  });

  test('should mark no languages on the tables tab, and show no legend', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const index = await partsIndex.find();

    expect([
      partsIndex.sayingIfAny(index, /^Uses (HTML|CSS|JavaScript)/),
      partsIndex.sayingIfAny(index, filledMarkMeans)
    ]).toEqual([null, null]);
  });
});
