import {TestApp} from '@__test_support/TestApp';
import {appAddress} from '@__test_support/appAddress';
import {tabKey} from '@__test_support/tabKey';
import {Paths} from '@navigation';
import {render, waitFor} from '@testing-library/react';
import {site} from '@pages/__test_support';
import {demosAt} from '@pages/Demos/__test_support';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {standInGithub} from '../../__test_support/standInGithub';
import {feedback} from '../__test_support/feedback';
import {museumResponses, standInMuseums} from '@components/museums/__test_support';

describe('Feedback opened and closed by its buttons', () => {
  beforeEach(() => {
    standInGithub.findsNoThread();
  });

  test('should open the dialog from the Feedback button', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();

    await feedback.open();

    expect(feedback.dialog()).toBeVisible();
  });

  test('should be reached by Tab', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();
    const opener = await feedback.opener();

    await tabKey.to(opener);

    expect(opener).toHaveFocus();
  });

  test('should keep the words a reader wrote after they follow the rail to the gallery', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The rail moved.');
    await feedback.cancel();
    await site.followRail('Gallery');
    await site.arrivedAt('Gallery');

    await feedback.open();

    expect(feedback.note()).toHaveValue('The rail moved.');
  });

  test('should close the dialog from Cancel', async () => {
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.cancel();

    expect(feedback.dialogIfAny()).not.toBeInTheDocument();
  });
});

describe('Feedback without a token', () => {
  test('should offer no Feedback button when the site has no token', async () => {
    render(<TestApp at="/" environment={{feedbackToken: ''}}/>);
    await site.pageTitled();

    expect(feedback.offeredIfAny()).not.toBeInTheDocument();
  });
});

describe('Feedback while a note is on its way', () => {
  test('should say the note is on its way and hold Send until GitHub answers', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.write('The sort menu hides.');
    await feedback.send();

    expect(feedback.status()).toHaveTextContent('Sending the note to GitHub.');
    expect(feedback.sendControl()).toBeDisabled();
    github.answers();
    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
  });

  test('should say in the note the live page it was sent from', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/record/?moment=concert"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.write('The timeline skips.');
    await feedback.send();

    await waitFor(() => expect(github.notes).toHaveLength(1));
    expect(github.notes[0]).toContain('Sent from https://ryandur.github.io/record/?moment=concert');
  });

  test('should send a note once however often Enter is pressed before GitHub answers', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.write('The sort menu hides.');
    await feedback.send();
    await feedback.send();
    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
  });

  test('should send a note once when Feedback is canceled and reopened before GitHub answers', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.writeSendCancelAndReopen('The sort menu hides.');

    await feedback.send();
    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
  });

  test('should keep a new note when the reply to an earlier one arrives', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.writeSendCancelAndReopen('The first.');
    await feedback.rewrite('The second.');

    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(feedback.note()).toHaveValue('The second.');
    expect(feedback.dialog()).toBeVisible();
  });

  test('should free Send when the reply to a note sent before a reopening arrives', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.writeSendCancelAndReopen('The sort menu hides.');

    github.answers();

    await waitFor(() => expect(feedback.sendControl()).toBeEnabled());
  });

  test('should say in the dialog that the note was sent when GitHub answers after Feedback is reopened', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.writeSendCancelAndReopen('The sort menu hides.');

    github.answers();

    expect(await feedback.dialogGitHubLink()).toHaveAttribute('href', 'https://github.test/discussions/9');
    expect(feedback.status()).toHaveTextContent(/^Sent\./);
  });

  test('should clear the sent note from the field when GitHub answers after Feedback is reopened', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.writeSendCancelAndReopen('The sort menu hides.');

    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(feedback.note()).toHaveValue('');
  });

  test('should keep a changed way to reach the reader when the reply to an earlier note arrives', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.leaveWayToReach('reader@example.test');
    await feedback.writeSendCancelAndReopen('The sort menu hides.');
    await feedback.changeWayToReach('another@example.test');

    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(feedback.wayToReach()).toHaveValue('another@example.test');
  });

  test('should clear the way to reach the reader with the sent note when GitHub answers after Feedback is reopened', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.leaveWayToReach('reader@example.test');
    await feedback.writeSendCancelAndReopen('The sort menu hides.');

    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(feedback.wayToReach()).toHaveValue('');
  });

  test('should make a new line on Shift and Enter, and send nothing', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.write('one');
    await feedback.startNewLine();
    await feedback.write('two');

    expect(feedback.note()).toHaveValue('one\ntwo');
    await feedback.send();
    github.answers();
    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
    expect(github.notes[0]).toContain('two');
  });

  test('should send nothing while the note is empty, and then only the note the reader writes', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    expect(feedback.note()).toBeRequired();
    await feedback.send();
    await feedback.sendFromWayToReach();

    await feedback.write('The sort menu hides.');
    await feedback.send();
    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
    expect(github.notes[0]).toContain('The sort menu hides.');
  });

  test('should send the note on Enter in the way to reach the reader', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');

    await feedback.sendFromWayToReach();
    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
  });

  test('should send a note once on Enter on Send', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');

    await feedback.sendFromSend();
    github.answers();

    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
  });

  test('should close on Enter on Cancel, and keep the words unsent', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');

    await feedback.cancelByEnter();

    expect(feedback.dialogIfAny()).not.toBeInTheDocument();
    await feedback.open();
    expect(feedback.note()).toHaveValue('The sort menu hides.');
    expect(feedback.status()).toBeEmptyDOMElement();
    await feedback.send();
    github.answers();
    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    expect(github.notes).toHaveLength(1);
  });
});

describe('Feedback about the page', () => {
  test('should name the page in the About line once its header names it', async () => {
    standInGithub.findsNoThread();
    render(<TestApp at={demosAt('tables')}/>);

    await feedback.open();

    expect(await feedback.says('About: Demos Tables')).toBeInTheDocument();
  });

  test('should name a part’s page in the About line by the part, not only its tab', async () => {
    standInGithub.findsNoThread();
    render(<TestApp at={demosAt('z-index/why-9999-still-loses')}/>);

    await feedback.open();

    expect(await feedback.says('About: Demos Z-index · Why 9999 still loses')).toBeInTheDocument();
  });

  test('should link to the Discussions page from a page with no thread yet', async () => {
    const search = standInGithub.tellsWhenItFindsNoThread();
    render(<TestApp at="/record/"/>);
    await site.pageTitled();

    await feedback.open();
    await search.answered;

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.com/RyanDur/ChosenPicachu/discussions');
  });

  test('should find the thread a demos tab already has, kept under the tab\'s own address', async () => {
    standInGithub.hasThread('Feedback: Demos Tables (/demos/tables/)');
    render(<TestApp at={demosAt('tables')}/>);

    await feedback.open();

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });

  test('should find a demos tab’s own thread when the address still holds the museum the reader chose', async () => {
    standInGithub.hasThread('Feedback: Demos Tables (/demos/tables/)');
    render(<TestApp at={demosAt('tables', '?gallery-tab=harvard')}/>);

    await feedback.open();

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });

  test('should find the thread a museum already has, kept under the museum’s address from before it was renamed', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInGithub.hasThread('Feedback: Gallery (/gallery/?tab=aic)');
    render(<TestApp at={`${Paths.artGallery}?gallery-tab=aic`}/>);

    await feedback.open();

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });
  test('should find a museum’s thread from the gallery’s address written without its last slash', async () => {
    standInMuseums.aic.answersAllArt(museumResponses.aic.allArt);
    standInGithub.hasThread('Feedback: Gallery (/gallery/?tab=aic)');
    render(<TestApp at="/gallery?gallery-tab=aic"/>);

    await feedback.open();

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });

  test('should find the thread a piece already has, under the piece’s address as it is', async () => {
    const piece = museumResponses.aic.piece;
    standInMuseums.aic.answersPiece(piece, piece.data.id);
    standInGithub.hasThread(`Feedback: A piece (/gallery/${piece.data.id}?tab=aic)`);
    render(<TestApp at={`${Paths.artGallery}${piece.data.id}?gallery-tab=aic`}/>);

    await feedback.open();

    expect(await feedback.pageThread()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });
});

describe('Feedback when GitHub refuses', () => {
  test('should say in its status line why GitHub refused a note after it closed, and keep the words', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();
    await feedback.cancel();
    github.refuses();
    await feedback.answeredWhileClosed();

    await feedback.open();

    expect(feedback.status()).toHaveTextContent('GitHub turned the request away. Your words are still here.');
    expect(feedback.note()).toHaveValue('The sort menu hides.');
  });

  test('should say GitHub has nothing at that address when the page’s thread is gone, and keep the words', async () => {
    standInGithub.losesPageThread();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();

    await feedback.write('The sort menu hides.');
    await feedback.send();

    await waitFor(() =>
      expect(feedback.status()).toHaveTextContent('GitHub has nothing at that address. Your words are still here.'));
    expect(feedback.note()).toHaveValue('The sort menu hides.');
  });
});

describe('Feedback when GitHub refuses a note after taking one', () => {
  test('should offer Cancel again, with no link left to the first note', async () => {
    standInGithub.takesOneNote();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();
    expect(await feedback.closeControl()).toBeInTheDocument();
    expect(await feedback.dialogGitHubLink()).toBeInTheDocument();
    await feedback.write('It also flickers.');

    await feedback.send();

    await waitFor(() =>
      expect(feedback.status()).toHaveTextContent('GitHub turned the request away. Your words are still here.'));
    expect(feedback.cancelControl()).toBeInTheDocument();
    expect(feedback.noteOnGitHubIfAny()).not.toBeInTheDocument();
  });
});

describe('Feedback once GitHub has its note', () => {
  test('should stay open and say in its status line where the note is on GitHub', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();

    github.answers();

    expect(await feedback.dialogGitHubLink()).toHaveAttribute('href', 'https://github.test/discussions/9');
    expect(feedback.dialog()).toBeVisible();
  });

  test('should say in its status line where a note sent after it closed is on GitHub', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();
    await feedback.cancel();
    github.answers();
    await feedback.noteOnGitHub();

    await feedback.open();

    expect(await feedback.dialogGitHubLink()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });

  test('should say where a note is on GitHub to a reader who went Back while it was sending', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at={demosAt('z-index')} cameFrom={demosAt('accordions')}/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();
    await appAddress.back();
    github.answers();
    await feedback.noteOnGitHub();

    await feedback.open();

    expect(await feedback.dialogGitHubLink()).toHaveAttribute('href', 'https://github.test/discussions/9');
  });

  test('should drop the link to a note read on another tab once Feedback has opened twice since', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at={demosAt('tables')}/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();
    await feedback.cancel();
    await demoTabs.open('Accordions');
    await feedback.open();
    github.answers();
    await feedback.dialogGitHubLink();
    await feedback.close();
    await feedback.open();
    await feedback.close();

    await feedback.open();

    expect(feedback.status()).toBeEmptyDOMElement();
  });

  test('should offer Close where it offered Cancel', async () => {
    const github = standInGithub.holdsItsAnswer();
    render(<TestApp at="/"/>);
    await site.pageTitled();
    await feedback.open();
    await feedback.write('The sort menu hides.');
    await feedback.send();

    github.answers();

    expect(await feedback.closeControl()).toBeInTheDocument();
  });
});
