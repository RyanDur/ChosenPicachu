import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';

describe('what the Z-index tab gives', () => {
  test('the paragraph after the pile ends on the last part building a menu and the banner', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.paragraphAfterPile()).toHaveTextContent(
      /Then we use what the browser gives now\. The last part builds a menu and this site’s banner the new way\.$/);
  });

  test('the paragraph after the pile leaves the top layer, the popover and the dialog to their parts', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.paragraphAfterPile()).not.toHaveTextContent(/top layer|popover|dialog/i);
  });

  test('the reader can say how a box gets over everything on the page', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.goalParagraph()).toHaveTextContent(/and how a box gets over everything on the page\.$/);
  });
});

describe('the z-index tab’s links to other tabs', () => {
  test('should link the tab it assumes, and each term it assumes to the accordions part that defines it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await demoTabs.assumedLinks('Z-index')).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`],
      ['a class', demosAt('accordions/a-box-remembers-the-fold')],
      ['a custom property', demosAt('accordions/the-measured-height')],
      ['reducers.from', demosAt('accordions/the-measured-height')]
    ]);
  });

  test('should link the accordions tab it names to that tab', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const tab = await demoTabs.arrivedOn('Z-index');

    expect(demosPage.linksToTabsIn(tab)).toEqual([
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });
});
