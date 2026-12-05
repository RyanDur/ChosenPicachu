import {render} from '@testing-library/react';
import {repository} from '@navigation';
import {TestApp} from '@__test_support/TestApp';
import {demoPage, demosAt} from '@pages/Demos/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {ResizeRecipe} from '../ResizeRecipe';

describe('the recipe of the tutorial Widen a column', () => {
  test('should link the resize step’s :has() to MDN', async () => {
    render(<TestApp at="/"><ResizeRecipe/></TestApp>);

    expect(await tablesTab.linkIn('Widen a column', ':has()')).toHaveAttribute('href', 'https://developer.mozilla.org/en-US/docs/Web/CSS/:has');
  });

  test('should stand the resize story in the html world', async () => {
    render(<TestApp at="/?demos-world=vanilla"><ResizeRecipe/></TestApp>);

    expect(await demoPage.findTitle('The trader can widen a column')).toBeInTheDocument();
  });

  test('should link capturing the pointer to setPointerCapture on MDN', async () => {
    render(<TestApp at="/"><ResizeRecipe/></TestApp>);

    expect((await tablesTab.linksIn('Widen a column', 'captures its pointer'))[0]).toHaveAttribute('href', expect.stringContaining('developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture'));
  });

  test('should link the React reader to the builds the blocks are carved from', async () => {
    render(<TestApp at={demosAt('tables/resize')}/>);

    expect(await tablesTab.implementationLink())
      .toHaveAttribute('href', repository.directory('src/pages/Demos/Tables/Builds'));
  });

  test('should link the vanilla reader to the resize file the blocks are carved from', async () => {
    render(<TestApp at={demosAt('tables/resize', '?demos-world=vanilla')}/>);

    expect(await tablesTab.implementationLink())
      .toHaveAttribute('href', repository.file('src/pages/Demos/Tables/Frame/Vanilla/table/resize.ts'));
  });
});
