import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, partsFold} from '@pages/Demos/__test_support';
import {menuBesideItsButton} from '@pages/Demos/ZIndexDemo/__test_support';

const letsBuild = 'z-index/lets-build-this-feature';

describe('the menu beside its button, in let’s build this feature', () => {
  test('should keep the tab order out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await menuBesideItsButton.tabOrder()).not.toHaveRole('status');
  });

  test('should mark the sample once the reader anchors the list, where nothing was marked before', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);
    expect(await menuBesideItsButton.marks()).toHaveLength(0);

    await menuBesideItsButton.stepsTo('2 · Anchor it');

    expect(await menuBesideItsButton.marks()).not.toHaveLength(0);
  });

  test('should mark another part of the sample once the reader adds the second placement', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);
    await menuBesideItsButton.stepsTo('2 · Anchor it');
    const anchored = await menuBesideItsButton.markedWords();

    await menuBesideItsButton.stepsTo('3 · A second placement');

    const after = await menuBesideItsButton.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(anchored);
  });

  test('should say the list follows its button once the reader anchors the list', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('2 · Anchor it');

    expect(await menuBesideItsButton.whatTheListDid()).toHaveTextContent('The list opens below its button and follows it.');
  });

  test('should open at the anchor step when a copied address says so', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-menu=anchor')}/>);

    expect(await menuBesideItsButton.step('2 · Anchor it')).toBeChecked();
  });

  test('an exhibit saved with the old name for its step opens at that step, and reads with the new name', async () => {
    render(<TestApp at={demosAt(letsBuild, '?menu=anchor')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-menu=anchor$/));
    expect(await menuBesideItsButton.step('2 · Anchor it')).toBeChecked();
  });

  test('should tell the reader to scroll their own page at the second placement', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    expect(await menuBesideItsButton.windowBar())
      .toHaveTextContent('The window · scroll your own page to flip the list');
  });

  test('should say the list moves above its button near the bottom of the reader’s window', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    expect(await menuBesideItsButton.whatTheListDid()).toHaveTextContent('The list opens below its button. Where the ' +
      'button nears the bottom edge of your window, the list moves above it.');
  });

  test('should say how the second placement moves the list, and how the reader sees it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    const howItGotThere = menuBesideItsButton.howItGotThere(
      /^position-try-fallbacks gives the browser a second placement to try/
    );

    expect(howItGotThere).toHaveTextContent(new RegExp('Scroll the page until the Sort by button nears the bottom of ' +
      'your window: the list runs out of room below and moves above its button\\.'));
  });

  test('should open at the second placement when a copied address says so', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-menu=second-placement')}/>);

    expect(await menuBesideItsButton.step('3 · A second placement')).toBeChecked();
  });

  test('should close an open menu when the arrow keys step back to the popover', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-menu=anchor')}/>);
    await menuBesideItsButton.opens();
    expect(await menuBesideItsButton.listIfOpen()).toBeInTheDocument();

    await menuBesideItsButton.stepsByKeyFrom('2 · Anchor it', 'ArrowLeft');

    expect(await menuBesideItsButton.step('1 · A popover')).toBeChecked();
    expect(await menuBesideItsButton.listIfOpen()).not.toBeInTheDocument();
  });

  test('should close an open menu when the arrow keys step on to the anchor', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);
    await menuBesideItsButton.opens();
    expect(await menuBesideItsButton.listIfOpen()).toBeInTheDocument();

    await menuBesideItsButton.stepsByKeyFrom('1 · A popover', 'ArrowRight');

    expect(await menuBesideItsButton.step('2 · Anchor it')).toBeChecked();
    expect(await menuBesideItsButton.listIfOpen()).not.toBeInTheDocument();
  });

  test('should close an open menu when the reader hides the parts by key', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-menu=anchor')}/>);
    await menuBesideItsButton.opens();
    expect(await menuBesideItsButton.listIfOpen()).toBeInTheDocument();

    await partsFold.enterOnHideParts();

    await partsFold.offersShowParts();
    expect(await menuBesideItsButton.listIfOpen()).not.toBeInTheDocument();
  });
});
