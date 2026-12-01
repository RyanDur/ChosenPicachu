import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {recipeFolds} from '@pages/Demos/Recipe/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {ColumnRecipe} from '../ColumnRecipe';

const part = 'Move a column';
const columnStory = 'The trader can move a column';

describe('the recipe of the tutorial Move a column', () => {
  test('should link the drag sort list demo, where its parts come from', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);

    expect(demoPage.linksToTabsIn(await tablesTab.recipe(part))).toEqual([
      ['Drag sort list demo', demosAt('drag-and-drop')]
    ]);
  });

  test('should link the charts’ price line part, where Maybe is taught', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);

    expect(demoPage.linksToPageIn(await tablesTab.recipe(part), chartPageAt('price')))
      .toEqual([['Price line part', chartPageAt('price')]]);
  });

  test('should open the recipe with its story closed', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    expect(recipeFolds.story(recipe, columnStory)).not.toHaveAttribute('open');
  });

  test('should count the steps of the pointer track on the story’s card', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);

    expect(recipeFolds.tally(recipeFolds.story(await tablesTab.recipe(part), columnStory))).toHaveTextContent(/^9 steps$/);
  });

  test('should count the steps of the keyboard track on the story’s card', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);

    await tablesTab.pick('By keyboard');

    expect(recipeFolds.tally(recipeFolds.story(await tablesTab.recipe(part), columnStory))).toHaveTextContent(/^3 steps$/);
  });

  test('should leave out the row story', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);

    expect(recipeFolds.queryStory(await tablesTab.recipe(part), 'The trader can move a row')).not.toBeInTheDocument();
  });

  test('opening the story shows the drag build with its steps closed', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, columnStory);

    expect(recipeFolds.story(recipe, columnStory)).toHaveAttribute('open');
    expect(recipeFolds.reveals(recipe).length).toBeGreaterThan(0);
    expect(recipeFolds.opened(recipeFolds.reveals(recipe))).toHaveLength(0);
  });

  test('the drag build in plain HTML links its implementation to its file on GitHub', async () => {
    render(<TestApp at="/?demos-world=vanilla"><ColumnRecipe/></TestApp>);
    await tablesTab.recipe(part);

    expect((await tablesTab.linksIn(part, 'the implementation'))[0]).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/blob/main/src/pages/Demos/Tables/Frame/Eager.ts');
  });

  test('should link the drag build out to the drag sort list demo, its implementation and insertBefore', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, columnStory);

    expect((await tablesTab.linksIn(part, /Drag sort list demo/))[0]).toHaveAttribute('href', '/demos/drag-and-drop/');
    expect((await tablesTab.linksIn(part, 'the implementation'))[0]).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/tree/main/src/pages/Demos/Tables/Builds/EagerTable');
    expect((await tablesTab.linksIn(part, 'insertBefore'))[0]).toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore'));
  });

  test('should teach the one build the table runs, whatever pace the address names', async () => {
    render(<TestApp at="/?demos-pace=lazy&demos-origin=keep&demos-motion=static"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await recipeFolds.press(recipe, columnStory);

    expect(recipeFolds.stepTitled(recipe, 'Commit inside the move')).toBeInTheDocument();
    expect(recipeFolds.stepTitled(recipe, 'Carry the real thing')).toBeInTheDocument();
    expect(recipeFolds.stepTitled(recipe, 'Let the column settle')).toBeInTheDocument();
  });

  test('the keyboard track teaches the move with the left and right arrows', async () => {
    render(<TestApp at="/"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await tablesTab.chooseInRecipe(part, 'By keyboard');

    expect(recipeFolds.stepTitled(recipe, 'Give focus a place to land')).toBeInTheDocument();
    expect(recipeFolds.stepTitled(recipe, 'The arrows give the direction')).toBeInTheDocument();
    expect(recipeFolds.stepTitled(recipe, 'Both parties slide')).toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Hold the pointer from the lift')).not.toBeInTheDocument();
  });

  test('switching back to the pointer track restores its road', async () => {
    render(<TestApp at="/?demos-track=keyboard"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    await tablesTab.chooseInRecipe(part, 'By pointer');

    expect(recipeFolds.stepTitled(recipe, 'Hold the pointer from the lift')).toBeInTheDocument();
  });

  test('the chosen track travels in the url', async () => {
    render(<TestApp at="/?demos-track=keyboard"><ColumnRecipe/></TestApp>);
    const recipe = await tablesTab.recipe(part);

    expect(recipeFolds.stepTitled(recipe, 'The arrows give the direction')).toBeInTheDocument();
    expect(recipeFolds.queryStepTitled(recipe, 'Hold the pointer from the lift')).not.toBeInTheDocument();
  });

  test('should stand on both tracks in the vanilla world', async () => {
    render(<TestApp at="/?demos-world=vanilla"><ColumnRecipe/></TestApp>);

    expect(recipeFolds.story(await tablesTab.recipe(part), columnStory)).toBeInTheDocument();
    await tablesTab.pick('By keyboard');
    expect(await demoPage.findTitle('Give focus a place to land')).toBeInTheDocument();
  });
});
