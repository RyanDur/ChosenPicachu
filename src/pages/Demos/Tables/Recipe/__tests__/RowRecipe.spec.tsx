import {render, within} from '@testing-library/react';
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

  test('teaches the carry turned vertical, by the grip', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, theSteps);

    expect(recipeFolds.stepTitled(recipe, 'Turn the carry vertical')).toBeInTheDocument();
  });

  test('teaches the up and down arrows beside the carry', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, theSteps);

    expect(recipeFolds.stepTitled(recipe, 'Turn the arrows vertical')).toBeInTheDocument();
  });

  test('offers no input track to choose', async () => {
    render(<TestApp at="/"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    expect(within(recipe).queryAllByRole('radio')).toEqual([]);
  });

  test('the row build in plain HTML shows the build the table runs', async () => {
    render(<TestApp at="/?demos-world=vanilla"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);
    await recipeFolds.press(recipe, theSteps);

    const vertical = await recipeFolds.revealed(recipeFolds.stepHeaded(recipe, 'Turn the carry vertical'));

    expect(recipeFolds.sourceLink(vertical, 'Vanilla/Eager.ts on GitHub')).toBeInTheDocument();
  });

  test('in plain HTML, the carry step leaves the arrow keys to the arrows step', async () => {
    render(<TestApp at="/?demos-world=vanilla"><RowRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);
    await recipeFolds.press(recipe, theSteps);

    const carry = await recipeFolds.revealed(recipeFolds.stepHeaded(recipe, 'Turn the carry vertical'));

    expect(carry).toHaveTextContent('carry.follow(grip, context);');
    expect(carry).not.toHaveTextContent("grip.addEventListener('keydown'");
  });
});
