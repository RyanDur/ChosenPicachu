import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {questionThatHoldsThePage} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';

describe('the question that holds the page, in a modal with the dialog element', () => {
  test('should mark the showModal() call in the script once the reader opens the dialog with showModal()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    await questionThatHoldsThePage.opensWith('showModal()');

    expect(await questionThatHoldsThePage.markedScript()).toEqual(['dialog.showModal();']);
  });

  test('should say the dialog opens in the middle of the window once the reader opens it with showModal()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    await questionThatHoldsThePage.opensWith('showModal()');

    expect(await questionThatHoldsThePage.whatTheDialogDid())
      .toHaveTextContent('The dialog opens in the middle of the window, over both cards, and the page behind it dims.');
  });

  test('should open the dialog with showModal() when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.wayPill('showModal()')).toBeChecked();
  });

  test('should open the dialog with show() when the address names a way it doesn’t know', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=sideways')}/>);

    expect(await questionThatHoldsThePage.wayPill('show()')).toBeChecked();
  });
});
