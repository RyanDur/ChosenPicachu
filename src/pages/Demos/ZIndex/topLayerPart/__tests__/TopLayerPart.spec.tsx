import {render} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {TestApp} from '@__test_support/TestApp';
import {demosPage, demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {partFoot} from '@pages/Demos/part/PartFoot/__test_support/partFoot';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {topLayerExhibit} from '@pages/Demos/ZIndex/topLayerPart/TopLayerExhibit/__test_support/topLayerExhibit';
import {zIndexTab} from '@pages/Demos/ZIndex/__test_support';

const topLayerPath = 'z-index/why-the-popover-wins';
const title = 'Why the popover wins';

describe('why the popover wins, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 6 of 8');
  });

  test('should link why 9999 still loses, which it builds on, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(topLayerPath, '?demos-raised=second')}/>);

    const part = await explanation.part(title);
    const opener = explanation.opener(part);

    expect(explanation.linkNamed(opener, 'Why 9999 still loses')).toHaveAttribute('href', demosAt('z-index/why-9999-still-loses', '?demos-raised=second'));
  });

  test('should show the menu in the top layer, the exhibit it explains', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);

    expect(await topLayerExhibit.find()).toBeInTheDocument();
  });

  test('should send the reader from the passage on the site’s menus to the Charts tab’s workspace, whose period menu is built the same way', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);
    const part = await explanation.part(title);

    await explanation.followBeside(part, /built from one component, Menu/, 'Charts tab’s workspace');

    expect(await appAddress.movedOnFrom(demosAt(topLayerPath))).toBe(demosAt('charts/the-workspace'));
  });

  test('should send the reader from the passage on the menu’s placement to the Charts tab’s workspace, whose period menu is placed that way', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);
    const part = await explanation.part(title);

    await explanation.followBeside(part, /The site’s Menu component places a menu/, 'Charts tab’s workspace');

    expect(await appAddress.movedOnFrom(demosAt(topLayerPath))).toBe(demosAt('charts/the-workspace'));
  });

  test('should link rule, at its first use, to part one’s page with the raised card carried', async () => {
    render(<TestApp at={demosAt(topLayerPath, '?demos-raised=second')}/>);

    const part = await explanation.part(title);

    expect(explanation.linkNamed(part, 'rule')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second'));
  });

  test('should lead back to part five’s page and on to part seven’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(topLayerPath, '?demos-raised=second')}/>);

    expect(await partFoot.leadsOn()).toEqual([
      ['Previous: 5. Why a fixed banner still loses', demosAt('z-index/why-a-fixed-banner-still-loses', '?demos-raised=second')],
      ['Next: 7. A modal with the dialog element', demosAt('z-index/a-modal-with-the-dialog-element', '?demos-raised=second')]
    ]);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);

    expect(await demoTabs.title('Demos Z-index')).toBeInTheDocument();
  });

  test('should keep Z-index as the current tab', async () => {
    render(<TestApp at={demosAt(topLayerPath)}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Z-index']);
  });
});

describe('why the popover wins, on the tab', () => {
  test('should link its title to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);

    const listing = partsPanel.entryOf(await partsPanel.find(), title);

    expect(explanation.linkNamed(listing, title)).toHaveAttribute('href', demosAt(topLayerPath, '?demos-raised=second'));
  });

  test('should link the tab’s introduction to its page, with the raised card carried', async () => {
    render(<TestApp at={demosAt('z-index', '?demos-raised=second')}/>);
    await demoTabs.arrivedOn('Z-index');

    const introduction = demosPage.says(/^Later tabs build on part 6, /);

    expect(explanation.linkNamed(introduction, title)).toHaveAttribute('href', demosAt(topLayerPath, '?demos-raised=second'));
  });
});
