import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage} from '@pages/Demos/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {ResizeRecipe} from '../ResizeRecipe';

describe('the recipe of the tutorial Widen a column', () => {
  test('should link the resize step’s :has() to MDN', async () => {
    render(<TestApp at="/"><ResizeRecipe/></TestApp>);

    expect(await tablesTab.linkIn('Widen a column', ':has()')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/:has');
  });

  test('the resize story stands in the html world', async () => {
    render(<TestApp at="/?demos-world=vanilla"><ResizeRecipe/></TestApp>);

    expect(await demoPage.findTitle('The trader can widen a column')).toBeInTheDocument();
  });

  test('should link capturing the pointer to setPointerCapture on MDN', async () => {
    render(<TestApp at="/"><ResizeRecipe/></TestApp>);

    expect((await tablesTab.linksIn('Widen a column', 'captures its pointer'))[0]).toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture'));
  });
});
