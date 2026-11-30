import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {questionThatHoldsThePage} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';

describe('the question that holds the page, in a modal with the dialog element', () => {
  test('should mark the show() call in the script while the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.markedScript()).toEqual(['dialog.show();']);
  });

  test('should say the dialog opens under its button and overlaps card two while the reader opens it with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.whatTheDialogDid())
      .toHaveTextContent('The dialog opens under its button, centered across the page, and overlaps card two.');
  });

  test('should say show() leaves the dialog a box on the page, stacked by parts 1 to 4’s rules', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('show() opens the dialog')).toHaveTextContent(
      'show() opens the dialog where we wrote it. The browser’s own rule gives an open dialog position: absolute and ' +
      'centers it from side to side, so it leaves the flow and the cards stay where they were. It is still a box on ' +
      'the page. It stacks by the rules of parts 1 to 4, and the page around it keeps working. No command opens a ' +
      'dialog without making it modal, so this way still needs script.');
  });

  test('should say where we meet a dialog opened with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.resultLine('Where we meet it:'))
      .toHaveTextContent('Where we meet it: A panel that stays open while we keep working, such as a find box.');
  });

  test('should give the Tab order past a dialog opened with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.resultLine('Tab order:'))
      .toHaveTextContent('Tab order: the little page, Delete card, then Cancel and Delete, then Open.');
  });

  test('should say the form closes a dialog opened with show(), with no script', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.resultLine('Closing:')).toHaveTextContent(
      'Closing: the form with method="dialog" closes the dialog when we press either of its buttons, with no script.');
  });

  test('should mark the button’s commandfor and command in the HTML while the reader opens the dialog with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.markedMarkup())
      .toContain('<button commandfor="delete-this-card" command="show-modal">Delete card</button>');
  });

  test('should show no script while the reader opens the dialog with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.markedScript()).toEqual([]);
  });

  test('should mark no command in the HTML while the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect((await questionThatHoldsThePage.markedMarkup()).filter(line => line.includes('command'))).toEqual([]);
  });

  test('should say the dialog opens in the middle of the window once the reader opens it with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    await questionThatHoldsThePage.opensWith('command="show-modal"');

    expect(await questionThatHoldsThePage.whatTheDialogDid())
      .toHaveTextContent('The dialog opens in the middle of the window, over both cards, and the page behind it dims.');
  });

  test('should say command="show-modal" moves the dialog to the top layer and makes the rest of the page inert', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('commandfor names the dialog')).toHaveTextContent(
      'commandfor names the dialog, and command="show-modal" tells the browser to open it as a modal when we press ' +
      'the button. The browser moves the dialog to the top layer and centers it in the window. Behind it the browser draws a ' +
      'backdrop, a box that covers the window, and we style it with ::backdrop. The browser also makes the rest of ' +
      'the page inert: it takes no clicks, and the Tab key passes over it.');
  });

  test('should say where we meet a dialog opened with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Where we meet it:')).toHaveTextContent(
      'Where we meet it: A question that needs an answer first: confirm a delete, sign in, discard changes.');
  });

  test('should give the Tab order inside a dialog opened with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Tab order:')).toHaveTextContent(
      'Tab order: Cancel, then Delete. The buttons on the page get no stop until the dialog closes.');
  });

  test('should say Escape also closes a dialog opened with command="show-modal", and focus goes back to Delete card', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.resultLine('Closing:')).toHaveTextContent(
      'Closing: the same form closes it, and so does Escape. The browser then gives focus back to what had it before ' +
      'the dialog opened: Delete card, when we pressed it from the keyboard.');
  });

  test('should sum up the exhibit in its foot: one dialog, opened two ways', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('The question that holds the page.')).toHaveTextContent(
      'The question that holds the page. One dialog, opened two ways. command="show-modal" lifts it to the top layer ' +
      'with no script, and show() leaves it in the page.');
  });

  test('should choose show() when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.wayPill('show()')).toBeChecked();
  });

  test('should choose command="show-modal" when the address names a way it doesn’t know', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=sideways')}/>);

    expect(await questionThatHoldsThePage.wayPill('command="show-modal"')).toBeChecked();
  });
});
