import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, pageFoot} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';
const title = 'A modal with the dialog element';

describe('a modal with the dialog element, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 7 of 8');
  });

  test('should link why Third is on top, the first part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why Third is on top')).toHaveAttribute('href', demosAt('z-index/why-third-is-on-top', '?demos-raised=second'));
  });

  test('should link why the popover wins, the last part it assumes, to its page with the raised card carried', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-raised=second')}/>);

    const opener = explanation.opener(await explanation.part(title));

    expect(explanation.linkNamed(opener, 'Why the popover wins')).toHaveAttribute('href', demosAt('z-index/why-the-popover-wins', '?demos-raised=second'));
  });

  test('should lead back to part six’s page and on to part eight’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-raised=second')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 6. Why the popover wins', demosAt('z-index/why-the-popover-wins', '?demos-raised=second')],
      ['Next: 8. Let’s build this feature', demosAt('z-index/lets-build-this-feature', '?demos-raised=second')]
    ]);
  });
});
