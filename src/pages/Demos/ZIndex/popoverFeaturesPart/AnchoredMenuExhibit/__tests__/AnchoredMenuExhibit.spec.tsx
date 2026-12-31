import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {partsHead} from '@pages/Demos/PartsLayout/PartsHead/__test_support/partsHead';
import {observerTab} from '@pages/Demos/ZIndex/popoverFeaturesPart/AnchoredMenuExhibit/__test_support/observerTab';
import {anchoredMenuExhibit} from '@pages/Demos/ZIndex/popoverFeaturesPart/AnchoredMenuExhibit/__test_support/anchoredMenuExhibit';

const popoverFeaturesPath = 'z-index/lets-build-this-feature';

describe('the menu beside its button, in let’s build this feature', () => {
  test('should keep the tab order out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(announcements.include(await anchoredMenuExhibit.tabOrder())).toBe(false);
  });

  test('should mark the sample once the reader anchors the list, where nothing was marked before', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    expect(await anchoredMenuExhibit.marks()).toHaveLength(0);

    await anchoredMenuExhibit.stepsTo('2 · Anchor it');

    expect(await anchoredMenuExhibit.marks()).not.toHaveLength(0);
  });

  test('should mark another part of the sample once the reader adds the second placement', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    await anchoredMenuExhibit.stepsTo('2 · Anchor it');
    const anchored = await anchoredMenuExhibit.markedWords();

    await anchoredMenuExhibit.stepsTo('3 · A second placement');

    const after = await anchoredMenuExhibit.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(anchored);
  });

  test('should say the list follows its button once the reader anchors the list', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await anchoredMenuExhibit.stepsTo('2 · Anchor it');

    expect(await anchoredMenuExhibit.listStatus()).toHaveTextContent('The list opens below its button and follows it.');
  });

  test('should open at the anchor step when a copied address says so', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-menu=anchor')}/>);

    expect(await anchoredMenuExhibit.step('2 · Anchor it')).toBeChecked();
  });

  test('an exhibit saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?menu=anchor')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-menu=anchor$/));
    expect(await anchoredMenuExhibit.step('2 · Anchor it')).toBeChecked();
  });

  test('should tell the reader to scroll their own page at the second placement', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await anchoredMenuExhibit.stepsTo('3 · A second placement');

    expect(await anchoredMenuExhibit.windowBar())
      .toHaveTextContent('The window · scroll your own page to flip the list');
  });

  test('should say the list moves above its button near the bottom of the reader’s window', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await anchoredMenuExhibit.stepsTo('3 · A second placement');

    expect(await anchoredMenuExhibit.listStatus()).toHaveTextContent('The list opens below its button. Where the ' +
      'button nears the bottom edge of your window, the list moves above it.');
  });

  test('should say how the second placement moves the list, and how the reader sees it', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await anchoredMenuExhibit.stepsTo('3 · A second placement');

    const placementReason = anchoredMenuExhibit.placementReason(
      /^position-try-fallbacks gives the browser a second placement to try/
    );

    expect(placementReason).toHaveTextContent(new RegExp('Scroll the page until the Sort by button nears the bottom of ' +
      'your window: the list runs out of room below and moves above its button\\.'));
  });

  test('should open at the second placement when a copied address says so', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-menu=second-placement')}/>);

    expect(await anchoredMenuExhibit.step('3 · A second placement')).toBeChecked();
  });

  test('should close an open menu when the arrow keys step back to the popover', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-menu=anchor')}/>);
    await anchoredMenuExhibit.opens();
    expect(await anchoredMenuExhibit.list()).toBeVisible();

    await anchoredMenuExhibit.stepsByKeyFrom('2 · Anchor it', 'ArrowLeft');

    expect(await anchoredMenuExhibit.step('1 · A popover')).toBeChecked();
    expect(await anchoredMenuExhibit.listIfOpen()).not.toBeInTheDocument();
  });

  test('should close an open menu when the arrow keys step on to the anchor', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    await anchoredMenuExhibit.opens();
    expect(await anchoredMenuExhibit.list()).toBeVisible();

    await anchoredMenuExhibit.stepsByKeyFrom('1 · A popover', 'ArrowRight');

    expect(await anchoredMenuExhibit.step('2 · Anchor it')).toBeChecked();
    expect(await anchoredMenuExhibit.listIfOpen()).not.toBeInTheDocument();
  });

  test('should close an open menu when the reader hides the parts by key', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-menu=anchor')}/>);
    await anchoredMenuExhibit.opens();
    expect(await anchoredMenuExhibit.list()).toBeVisible();

    await partsHead.enterOnHide();

    await partsHead.offersToShow();
    expect(await anchoredMenuExhibit.listIfOpen()).not.toBeInTheDocument();
  });

  test('should stop following the window’s size when it changes before the browser says the button is gone', async () => {
    const page = observerTab();
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-menu=anchor')} page={page}/>);
    await anchoredMenuExhibit.opens();
    await waitFor(() => expect(page.listenersFor('resize')).toBe(1));
    await partsHead.enterOnHide();
    await partsHead.offersToShow();

    await page.changesSize();

    expect(page.listenersFor('resize')).toBe(0);
  });
});
