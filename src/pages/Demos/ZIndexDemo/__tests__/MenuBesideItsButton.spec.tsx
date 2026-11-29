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
});
