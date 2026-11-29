import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, pageFoot} from '@pages/Demos/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';

describe('a modal with the dialog element, on its own page', () => {
  test('should say its place in the z-index book', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await zIndexTab.place()).toHaveTextContent('Z-index · part 7 of 8');
  });

  test('should lead back to part six’s page and on to part eight’s page, by number and title, with the raised card carried', async () => {
    render(<TestApp at={demosAt(aModal, '?raised=second')}/>);

    expect(await pageFoot.leadsOn()).toEqual([
      ['Previous: 6. Why the popover wins', demosAt('z-index/why-the-popover-wins', '?raised=second')],
      ['Next: 8. Let’s build this feature', demosAt('z-index/lets-build-this-feature', '?raised=second')]
    ]);
  });
});
