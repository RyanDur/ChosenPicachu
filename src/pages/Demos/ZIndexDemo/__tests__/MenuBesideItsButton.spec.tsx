import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {menuBesideItsButton} from '@pages/Demos/ZIndexDemo/__test_support';

const letsBuild = 'z-index/lets-build-this-feature';

describe('the menu beside its button, in let’s build this feature', () => {
  test('should mark the button’s anchor name and the list’s placement once the reader anchors the list', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('2 · Anchor it');

    expect(await menuBesideItsButton.markedRules()).toEqual([
      '.sort-by {', 'anchor-name: --sort;', '}',
      '.sort-list {', 'position-anchor: --sort;', 'position-area: block-end;', '}'
    ]);
  });

  test('should say the list follows its button once the reader anchors the list', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('2 · Anchor it');

    expect(await menuBesideItsButton.whatTheListDid()).toHaveTextContent('The list opens below its button and follows it.');
  });

  test('should open at the anchor step when a copied address says so', async () => {
    render(<TestApp at={demosAt(letsBuild, '?menu=anchor')}/>);

    expect(await menuBesideItsButton.step('2 · Anchor it')).toBeChecked();
  });

  test('should mark only the second placement once the reader adds it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    expect(await menuBesideItsButton.markedRules())
      .toEqual(['.sort-list {', 'position-try-fallbacks: flip-block;', '}']);
  });

  test('should keep the anchor’s rules, unmarked, beside the second placement', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    const theAnchor = ['anchor-name: --sort;', 'position-anchor: --sort;', 'position-area: block-end;'];
    const marked = await menuBesideItsButton.markedRules();

    expect(await menuBesideItsButton.cssLines()).toEqual(expect.arrayContaining(theAnchor));
    expect(marked.filter(line => theAnchor.includes(line))).toEqual([]);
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

  test('should tell the reader what to do when their window can’t show the second placement', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await menuBesideItsButton.stepsTo('3 · A second placement');

    const howItGotThere = menuBesideItsButton.howItGotThere(
      /^position-try-fallbacks gives the browser a second placement to try/
    );

    expect(howItGotThere).toHaveTextContent(new RegExp('If your window is too tall for the button to get that low, ' +
      'make it shorter or zoom in\\. On a phone, the bars at the bottom of the screen cover that edge, so the list ' +
      'opens over them instead\\.$'));
  });

  test('should open at the second placement when a copied address says so', async () => {
    render(<TestApp at={demosAt(letsBuild, '?menu=second-placement')}/>);

    expect(await menuBesideItsButton.step('3 · A second placement')).toBeChecked();
  });
});
