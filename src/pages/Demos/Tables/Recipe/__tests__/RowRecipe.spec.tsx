import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {RowRecipe} from '../RowRecipe';

const part = 'Move a row';
const theSteps = 'The steps, one at a time';

describe('the recipe of the tutorial Move a row', () => {
  test('should link the drag sort tab’s keyboard part where it explains the row grip', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);

    expect(demoPage.linksToPageIn(await tablesTab.recipe(part), demosAt('drag-and-drop/the-same-moves-from-the-keyboard'))).toEqual([
      ['drag sort tab', demosAt('drag-and-drop/the-same-moves-from-the-keyboard')]
    ]);
  });

  test('should open the recipe with its steps closed', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    expect(recipeFolds.fold(recipe, theSteps)).not.toHaveAttribute('open');
  });

  test('the pointer track teaches the carry turned vertical, by the grip', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, theSteps);

    expect(recipeFolds.stepTitled(recipe, 'Turn the carry vertical')).toBeInTheDocument();
  });

  test('the keyboard track teaches the up and down arrows', async () => {
    render(<TestApp at="/?demos-track=keyboard"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, theSteps);

    expect(recipeFolds.stepTitled(recipe, 'Turn the arrows vertical')).toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Turn the carry vertical')).not.toBeInTheDocument();
  });

  test('the row build in plain HTML shows the build the table runs', async () => {
    render(<TestApp at="/?demos-world=vanilla&demos-pace=lazy"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);
    await recipeFolds.press(recipe, theSteps);

    const vertical = await recipeFolds.revealed(recipeFolds.stepHeaded(recipe, 'Turn the carry vertical'));

    expect(recipeFolds.sourceLink(vertical, 'Vanilla/Eager.ts on GitHub')).toBeInTheDocument();
  });
});
