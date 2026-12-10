import {render} from '@testing-library/react';
import {repository} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {MenuRecipe} from '../MenuRecipe';

describe('the recipe of the tutorial Order the rows by a measure', () => {
  test('should open the menu’s steps fold closed', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);
    const recipe = await tablesTab.recipe('Order the rows by a measure');

    expect(recipeFolds.fold(recipe, 'The steps, one at a time')).not.toHaveAttribute('open');
  });

  test('should hold the menu’s steps inside the fold The steps, one at a time', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);
    const recipe = await tablesTab.recipe('Order the rows by a measure');

    expect(recipeFolds.stepList(recipeFolds.fold(recipe, 'The steps, one at a time'))).toBeInTheDocument();
  });

  test('should cite the z-index part on the popover where the popover comes back, and again where a component does', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);

    expect(demoPage.linksToPageIn(await tablesTab.recipe('Order the rows by a measure'), demosAt('z-index/why-the-popover-wins'))).toEqual([
      ['Why the popover wins', demosAt('z-index/why-the-popover-wins')],
      ['Why the popover wins', demosAt('z-index/why-the-popover-wins')]
    ]);
  });

  test('takes the vanilla reader from Maybe to the charts’ open a socket part, where it is taught', async () => {
    const thePage = demosAt('tables/menu', '?demos-world=vanilla');
    render(<TestApp at={thePage}/>);

    await tablesTab.follow('Open a socket part');

    expect(await appAddress.movedOnFrom(thePage)).toBe(`${chartPageAt('open-a-socket')}?demos-world=vanilla`);
  });

  test('should link position-area to MDN', async () => {
    render(<TestApp at="/"><MenuRecipe/></TestApp>);

    expect((await tablesTab.linksIn('Order the rows by a measure', 'position-area'))[0]).toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/CSS/position-area'));
  });

  test('should link the React reader to the builds the blocks are carved from', async () => {
    render(<TestApp at={demosAt('tables/menu')}/>);

    expect(await tablesTab.implementationLink())
      .toHaveAttribute('href', repository.directory('src/pages/Demos/Tables/Builds'));
  });

  test('should link the vanilla reader to the menus file the blocks are carved from', async () => {
    render(<TestApp at={demosAt('tables/menu', '?demos-world=vanilla')}/>);

    expect(await tablesTab.implementationLink())
      .toHaveAttribute('href', repository.file('src/pages/Demos/Tables/Frame/Vanilla/table/menus.ts'));
  });
});
