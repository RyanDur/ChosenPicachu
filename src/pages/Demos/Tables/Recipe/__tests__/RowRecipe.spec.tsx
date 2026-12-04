import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {RowRecipe} from '../RowRecipe';

const part = 'Move a row';
const rowStory = 'The trader can move a row';

describe('the recipe of the tutorial Move a row', () => {
  test('should link the drag sort tab where it explains the row grip', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);

    expect(demoPage.linksToTabsIn(await tablesTab.recipe(part))).toEqual([
      ['drag sort tab', demosAt('drag-and-drop')]
    ]);
  });

  test('should open the recipe with its story closed, and no story about columns', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    expect(recipeFolds.story(recipe, rowStory)).not.toHaveAttribute('open');
    expect(recipeFolds.queryStory(recipe, 'The trader can move a column')).not.toBeInTheDocument();
  });

  test('the pointer track teaches the carry turned vertical, by the grip', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, rowStory);

    expect(recipeFolds.stepTitled(recipe, 'Turn the carry vertical')).toBeInTheDocument();
  });

  test('the keyboard track teaches the up and down arrows', async () => {
    render(<TestApp at="/?demos-track=keyboard"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, rowStory);

    expect(recipeFolds.stepTitled(recipe, 'Turn the arrows vertical')).toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Turn the carry vertical')).not.toBeInTheDocument();
  });

  test('the row build in plain HTML shows the build the table runs', async () => {
    render(<TestApp at="/?demos-world=vanilla&demos-pace=lazy"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);
    await recipeFolds.press(recipe, rowStory);

    const vertical = await recipeFolds.revealed(recipeFolds.stepHeaded(recipe, 'Turn the carry vertical'));

    expect(recipeFolds.sourceLink(vertical, 'Vanilla/Eager.ts on GitHub')).toBeInTheDocument();
  });
});
