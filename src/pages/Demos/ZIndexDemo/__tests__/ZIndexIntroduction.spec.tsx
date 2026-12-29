import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

describe('what the Z-index tab gives', () => {
  test('the paragraph after the pile ends on the last part building a menu and the banner', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.afterThePile()).toHaveTextContent(
      /Then we use what the browser gives now\. The last part builds a menu and this site’s banner the new way\.$/);
  });

  test('the paragraph after the pile leaves the top layer, the popover and the dialog to their parts', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.afterThePile()).not.toHaveTextContent(/top layer|popover|dialog/i);
  });

  test('the reader can say how a box gets over everything on the page', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.byTheEnd()).toHaveTextContent(/and how a box gets over everything on the page\.$/);
  });
});
