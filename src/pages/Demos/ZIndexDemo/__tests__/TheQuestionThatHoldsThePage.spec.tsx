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

  test('should tell what the dialog did in a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.whatTheDialogDid()).toBeInTheDocument();
  });

  test('should tell something else in that line once the reader chooses the other way', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);
    const atShow = (await questionThatHoldsThePage.whatTheDialogDid()).textContent;
    expect(atShow).not.toBe('');

    await questionThatHoldsThePage.opensWith('command="show-modal"');

    expect((await questionThatHoldsThePage.whatTheDialogDid()).textContent).not.toBe(atShow);
  });

  test('should say no command opens a dialog as one more box on the page, so show() still needs script', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('show() opens the dialog'))
      .toHaveTextContent('No command opens a dialog as one more box on the page, so this way still needs script.');
  });

  test('should give where we meet it a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Where we meet it:')).toBeInTheDocument();
  });

  test('should give the Tab order a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Tab order:')).toBeInTheDocument();
  });

  test('should give closing a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.resultLine('Closing:')).toBeInTheDocument();
  });

  test('should mark the button’s commandfor and command in the HTML while the reader opens the dialog with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.markedMarkup())
      .toContain('<button commandfor="delete-this-card" command="show-modal">Delete card</button>');
  });

  test('should show no script while the reader opens the dialog with command="show-modal"', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.scriptSamples()).toEqual([]);
  });

  test('should write no command in the HTML while the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.markup()).not.toContain('command');
  });

  test('should name show-modal in how the modal way works', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await questionThatHoldsThePage.paragraphOpening('Pressing a button whose command'))
      .toHaveTextContent('whose command is show-modal moves the dialog');
  });

  test('should choose show() when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    expect(await questionThatHoldsThePage.wayPill('show()')).toBeChecked();
  });

  test('should choose command="show-modal" when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=modal')}/>);

    expect(await questionThatHoldsThePage.wayPill('command="show-modal"')).toBeChecked();
  });

  test('should choose command="show-modal" when the address names a way it doesn’t know', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=sideways')}/>);

    expect(await questionThatHoldsThePage.wayPill('command="show-modal"')).toBeChecked();
  });
});
