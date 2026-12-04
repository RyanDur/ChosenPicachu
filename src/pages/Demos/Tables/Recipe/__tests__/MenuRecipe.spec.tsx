import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {MenuRecipe} from '../MenuRecipe';

describe('the recipe of the tutorial Order the rows by a measure', () => {
  test('the menu story stands in the html world', async () => {
    render(<TestApp at="/?demos-world=vanilla"><MenuRecipe/></TestApp>);

    expect(await demoPage.findTitle('The trader can order the rows by any measure, largest or smallest first, and go back to their own order')).toBeInTheDocument();
  });

  test('should cite the z-index part on the popover where the popover comes back, and again where a component does', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);

    expect(demoPage.linksToPageIn(await tablesTab.recipe('Order the rows by a measure'), demosAt('z-index/why-the-popover-wins'))).toEqual([
      ['Why the popover wins', demosAt('z-index/why-the-popover-wins')],
      ['Why the popover wins', demosAt('z-index/why-the-popover-wins')]
    ]);
  });

  test('should link the charts’ price line part, where Maybe is taught, in the html world', async () => {
    render(<TestApp at="/?demos-world=vanilla"><MenuRecipe/></TestApp>);

    expect(demoPage.linksToPageIn(await tablesTab.recipe('Order the rows by a measure'), chartPageAt('price')))
      .toEqual([['Price line part', chartPageAt('price')]]);
  });

  test('should link position-area to MDN', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);

    expect((await tablesTab.linksIn('Order the rows by a measure', 'position-area'))[0]).toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/CSS/position-area'));
  });
});
