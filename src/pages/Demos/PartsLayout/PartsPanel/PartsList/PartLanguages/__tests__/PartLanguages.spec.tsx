import {isInaccessible, render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {readingOrder} from '@__test_support/readingOrder';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';

const filledMarkMeans = 'A filled mark means the part uses that language.';

describe('the languages each part uses, in the parts list', () => {
  test('should say the measured height uses HTML, CSS and JavaScript', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.entrySaying(panel, 'The measured height', 'Uses HTML, CSS and JavaScript.'))
      .toBeInTheDocument();
  });

  test('should say an accordion in HTML alone uses HTML', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.entrySaying(panel, 'An accordion in HTML alone', 'Uses HTML.')).toBeInTheDocument();
  });

  test('should say the max-height guess uses HTML and CSS', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.entrySaying(panel, 'The max-height guess', 'Uses HTML and CSS.')).toBeInTheDocument();
  });

  test('should say how a sliding fold moves uses CSS', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.entrySaying(panel, 'How a sliding fold moves', 'Uses CSS.')).toBeInTheDocument();
  });

  test('should keep the marks out of what a screen reader hears', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(isInaccessible(partsPanel.entrySaying(panel, 'The measured height', 'JS'))).toBe(true);
  });

  test('should say what a filled mark means after the last part', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(readingOrder.breaks([
      partsPanel.linkIn(panel, 'How a sliding fold moves'),
      partsPanel.saying(panel, filledMarkMeans)
    ])).toEqual([]);
  });

  test('should keep the legend out of what a screen reader hears', async () => {
    render(<TestApp at={demosAt('accordions')}/>);

    const panel = await partsPanel.find();

    expect(isInaccessible(partsPanel.saying(panel, filledMarkMeans))).toBe(true);
  });

  test('should mark no languages on the tables tab, and show no legend', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    const panel = await partsPanel.find();

    expect([
      partsPanel.sayingIfAny(panel, /^Uses (HTML|CSS|JavaScript)/),
      partsPanel.sayingIfAny(panel, /^(HTML|CSS|JS)$/),
      partsPanel.sayingIfAny(panel, filledMarkMeans)
    ]).toEqual([null, null, null]);
  });
});
