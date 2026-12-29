import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {demosAt, partsFold} from '@pages/Demos/__test_support';
import {modalDialogExhibit} from '@pages/Demos/ZIndexDemo/__test_support';

const aModal = 'z-index/a-modal-with-the-dialog-element';

describe('the question that holds the page, in a modal with the dialog element', () => {
  test('should say its markup was written for the page while the reader opens the dialog with show-modal',
    async () => {
      render(<TestApp at={demosAt(aModal)}/>);

      expect(await modalDialogExhibit.listingsRead()).toEqual(['a listing', 'Written for this page']);
    });

  test('should say once, under its markup and its script, that both were written for the page while it opens with show()',
    async () => {
      render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);

      expect(await modalDialogExhibit.listingsRead())
        .toEqual(['a listing', 'a listing', 'Written for this page']);
    });

  test('a dialog saved with the old name for how it opens opens that way, and reads with the new name', async () => {
    render(<TestApp at={demosAt(aModal, '?opens-with=show')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-opens-with=show$/));
    expect(await modalDialogExhibit.wayPill('show()')).toBeChecked();
  });

  test('should show a script sample while the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);

    expect(await modalDialogExhibit.scriptSamples()).toHaveLength(1);
  });

  test('should show no script sample while the reader opens the dialog with show-modal', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.scriptSamples()).toEqual([]);
  });

  test('should mark another part of the samples once the reader opens the dialog with show()', async () => {
    render(<TestApp at={demosAt(aModal)}/>);
    const withCommand = await modalDialogExhibit.markedWords();

    await modalDialogExhibit.opensWith('show()');

    const after = await modalDialogExhibit.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(withCommand);
  });

  test('should mark another part of the samples once the reader goes back to show-modal', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);
    const withShow = await modalDialogExhibit.markedWords();

    await modalDialogExhibit.opensWith('show-modal');

    const after = await modalDialogExhibit.markedWords();
    expect(after).not.toHaveLength(0);
    expect(after).not.toEqual(withShow);
  });

  test('should tell what the dialog did in a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.whatTheDialogDid()).toBeInTheDocument();
  });

  test('should tell something else in that line once the reader chooses the other way', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);
    const atShow = (await modalDialogExhibit.whatTheDialogDid()).textContent;
    expect(atShow).not.toBe('');

    await modalDialogExhibit.opensWith('show-modal');

    expect((await modalDialogExhibit.whatTheDialogDid()).textContent).not.toBe(atShow);
  });

  test('should say no command opens a dialog as one more box on the page, so show() still needs script', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);

    expect(await modalDialogExhibit.howTheWayWorks())
      .toHaveTextContent('No command opens a dialog as one more box on the page, so this way still needs script.');
  });

  test('should give where we meet it a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.resultLine('Where we meet it:')).toBeInTheDocument();
  });

  test('should give the Tab order a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.resultLine('Tab order:')).toBeInTheDocument();
  });

  test('should give closing a line of its own', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.resultLine('Closing:')).toBeInTheDocument();
  });

  test('should name show-modal in how the modal way works', async () => {
    render(<TestApp at={demosAt(aModal)}/>);

    expect(await modalDialogExhibit.howTheWayWorks()).toHaveTextContent('show-modal');
  });

  test('should choose show() when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);

    expect(await modalDialogExhibit.wayPill('show()')).toBeChecked();
  });

  test('should choose show-modal when a copied address says so', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=modal')}/>);

    expect(await modalDialogExhibit.wayPill('show-modal')).toBeChecked();
  });

  test('should choose show-modal when the address names a way it doesn’t know', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=sideways')}/>);

    expect(await modalDialogExhibit.wayPill('show-modal')).toBeChecked();
  });

  test('should leave a dialog opened with show() open when the page changes around it', async () => {
    render(<TestApp at={demosAt(aModal, '?demos-opens-with=show')}/>);
    await modalDialogExhibit.asks();

    await partsFold.enterOnHideParts();

    await partsFold.offersShowParts();
    expect(await modalDialogExhibit.question()).toBeVisible();
  });
});
