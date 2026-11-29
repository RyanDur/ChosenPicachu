import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {questionThatHoldsThePage} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';

describe('the question that holds the page, in a modal with the dialog element', () => {
  test('should mark the show() call in the script while the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.markedScript()).toEqual(['dialog.show();']);
  });

  test('should say the dialog opens under its button and overlaps card two while the reader opens it with show()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.whatTheDialogDid())
      .toHaveTextContent('The dialog opens under its button, centered across the page, and overlaps card two.');
  });

  test('should say show() leaves the dialog a box on the page, stacked by parts 1 to 4’s rules', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('show() opens the dialog')).toHaveTextContent(
      'show() opens the dialog where we wrote it. The browser’s own rule gives an open dialog position: absolute and ' +
      'centers it from side to side, so it leaves the flow and the cards stay where they were. It is still a box on ' +
      'the page. It stacks by the rules of parts 1 to 4, and the page around it keeps working.');
  });

  test('should say where we meet a dialog opened with show()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Where we meet it:'))
      .toHaveTextContent('Where we meet it: A panel that stays open while we keep working, such as a find box.');
  });

  test('should give the Tab order past a dialog opened with show()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Tab order:'))
      .toHaveTextContent('Tab order: the little page, Delete card, then Cancel and Delete, then Open.');
  });

  test('should say the form closes a dialog opened with show(), with no script', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Closing:')).toHaveTextContent(
      'Closing: the form with method="dialog" closes the dialog when we press either of its buttons, with no script.');
  });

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

  test('should say showModal() moves the dialog to the top layer and makes the rest of the page inert', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('showModal() moves the dialog')).toHaveTextContent(
      'showModal() moves the dialog to the top layer and centers it in the window. Behind it the browser draws a ' +
      'backdrop, a box that covers the window, and we style it with ::backdrop. The browser also makes the rest of ' +
      'the page inert: it takes no clicks, and the Tab key passes over it.');
  });

  test('should say where we meet a dialog opened with showModal()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Where we meet it:')).toHaveTextContent(
      'Where we meet it: A question that needs an answer first: confirm a delete, sign in, discard changes.');
  });

  test('should give the Tab order inside a dialog opened with showModal()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Tab order:')).toHaveTextContent(
      'Tab order: Cancel, then Delete. The buttons on the page get no stop until the dialog closes.');
  });

  test('should say Escape also closes a dialog opened with showModal(), and focus goes back to Delete card', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Closing:')).toHaveTextContent(
      'Closing: the same form closes it, and so does Escape. The browser then gives focus back to what had it before ' +
      'the dialog opened: Delete card, when we pressed it from the keyboard.');
  });

  test('should sum up the exhibit in its foot: one dialog, opened two ways', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('The question that holds the page.')).toHaveTextContent(
      'The question that holds the page. One dialog, opened two ways. show() leaves it in the page, and showModal() ' +
      'lifts it to the top layer.');
  });

  test('should choose showModal() when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.wayPill('showModal()')).toBeChecked();
  });

  test('should choose show() when the address names a way it doesn’t know', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=sideways')}/>);

    expect(await questionThatHoldsThePage.wayPill('show()')).toBeChecked();
  });
});
