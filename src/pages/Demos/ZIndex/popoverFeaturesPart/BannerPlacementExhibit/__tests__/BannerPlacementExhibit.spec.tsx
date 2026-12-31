import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/appAddress';
import {pageTakeover} from '@__test_support/pageTakeover';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {announcements} from '@__test_support/announcements';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {BannerPlacementExhibit} from '@pages/Demos/ZIndex/popoverFeaturesPart/BannerPlacementExhibit';
import {bannerPlacementExhibit} from '@pages/Demos/ZIndex/popoverFeaturesPart/BannerPlacementExhibit/__test_support/bannerPlacementExhibit';

const popoverFeaturesPath = 'z-index/lets-build-this-feature';

describe('the banner at the window’s edge, in let’s build this feature', () => {
  test('should offer nine places for the banner to land, named as a screen reader hears them', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.places()).toEqual([
      'at the top left corner', 'at the top edge', 'at the top right corner', 'at the left edge', 'in the middle',
      'at the right edge', 'at the bottom left corner', 'at the bottom edge', 'at the bottom right corner'
    ]);
  });

  test('should start with the banner landing in the middle, and name no place under the grid', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['in the middle']);
    expect(await bannerPlacementExhibit.landingName()).toBe('');
  });

  test('should choose the place the reader picks, and name it under the grid', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.landsAt('at the bottom right corner');

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['at the bottom right corner']);
    expect(await bannerPlacementExhibit.landingName()).toBe('at the bottom right corner');
  });

  test('should keep the chosen place in the address', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.landsAt('at the bottom right corner');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-lands=bottom-right$/));
  });

  test('should open on the place a copied link names', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=top-left')}/>);

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['at the top left corner']);
  });

  test('should send the banner back to the middle when the reader presses the chosen place again', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=bottom-right')}/>);

    await bannerPlacementExhibit.landsAt('at the bottom right corner');

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['in the middle']);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('should send the banner back to the middle when the reader picks the middle with a corner chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=bottom-right')}/>);

    await bannerPlacementExhibit.landsAt('in the middle');

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['in the middle']);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('should choose the place the reader presses from the keyboard', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.landsByKeyboardAt('at the top right corner');

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['at the top right corner']);
  });

  test('should keep the middle when the reader presses it while it is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.landsAt('in the middle');

    expect(await bannerPlacementExhibit.pressedPlaces()).toEqual(['in the middle']);
  });

  test('should say the banner opens at the place the reader chose', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=bottom-right')}/>);

    expect(await bannerPlacementExhibit.status())
      .toHaveTextContent('The banner opens at the bottom right corner of the window, and stays until we press ×.');
  });

  test('should say where the banner lands and where it comes from together', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=top-left&demos-banner-from=left')}/>);

    expect(await bannerPlacementExhibit.status()).toHaveTextContent(
      'The banner opens at the top left corner of the window, sliding in from the left, and stays until we press ×.');
  });

  test('should keep the lines whose words never change out of what a screen reader announces', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=bottom-right&demos-banner-goes=down')}/>);

    expect(announcements.include(await bannerPlacementExhibit.resultLine('Where it lands:'))).toBe(false);
    expect(announcements.include(await bannerPlacementExhibit.resultLine('More than one:'))).toBe(false);
    expect(announcements.include(await bannerPlacementExhibit.resultLine('For a screen reader:'))).toBe(false);
    expect(announcements.include(await bannerPlacementExhibit.resultLine('Compared with:'))).toBe(false);
  });

  test('should tell where the banner lands once a place other than the middle is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-lands=bottom-right')}/>);

    expect(await bannerPlacementExhibit.resultLine('Where it lands:')).toHaveTextContent('Where it lands: we write ' +
      'over the banner’s own margin: auto. A side with the site’s 16px gap, var(--base-x-2), holds the ' +
      'banner near that edge, and a side with auto gives way. The banner needs no anchor, because it belongs to the ' +
      'window and not to its button. On a phone, the site lifts the bottom places above its own bars.');
  });

  test('should not tell where the banner lands while it lands in the middle', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.status();

    expect(await bannerPlacementExhibit.missingResultLine('Where it lands:')).not.toBeInTheDocument();
  });

  test('should offer four directions for a new banner to go', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.directions()).toEqual(['below', 'above', 'to the left', 'to the right']);
  });

  test('should start with no direction chosen for a new banner', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.pressedDirections()).toEqual([]);
  });

  test('should choose the direction the reader presses, and keep it in the address', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.newOneGoes('below');

    expect(await bannerPlacementExhibit.pressedDirections()).toEqual(['below']);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-goes=down$/));
  });

  test('should open a copied link on the direction it holds', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=left')}/>);

    expect(await bannerPlacementExhibit.pressedDirections()).toEqual(['to the left']);
  });

  test('should empty the direction when the reader presses the chosen one again', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=up')}/>);

    await bannerPlacementExhibit.newOneGoes('above');

    expect(await bannerPlacementExhibit.pressedDirections()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('a place chosen after a banner is closed keeps the focus the reader gave it', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.dismissesNews('Saved.');

    await bannerPlacementExhibit.landsAt('at the top edge');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent('demos-banner-lands=top'));
    expect(await bannerPlacementExhibit.place('at the top edge')).toHaveFocus();
  });

  test('should offer two times for a banner’s room to open', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.timings()).toEqual(['before the slide', 'with the slide']);
  });

  test('should start with no time chosen for a banner’s room to open', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.pressedTimings()).toEqual([]);
  });

  test('should keep the chosen time in the address, and fill the top side and below while they are empty', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.itsRoomOpens('before the slide');

    expect(await bannerPlacementExhibit.pressedTimings()).toEqual(['before the slide']);
    await waitFor(() => expect(Object.fromEntries(new URLSearchParams(appAddress.search().textContent ?? ''))).toEqual(
      {'demos-banner-room': 'before', 'demos-banner-from': 'top', 'demos-banner-goes': 'down'}));
  });

  test('should keep the side and direction already chosen when the reader chooses a time', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=left&demos-banner-goes=right')}/>);

    await bannerPlacementExhibit.itsRoomOpens('with the slide');

    await waitFor(() => expect(Object.fromEntries(new URLSearchParams(appAddress.search().textContent ?? ''))).toEqual(
      {'demos-banner-from': 'left', 'demos-banner-goes': 'right', 'demos-banner-room': 'with'}));
  });

  test('should fill the top side when the reader chooses a time on a link whose side names no side', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=bogus&demos-banner-goes=down')}/>);

    await bannerPlacementExhibit.itsRoomOpens('before the slide');

    await waitFor(() => expect(Object.fromEntries(new URLSearchParams(appAddress.search().textContent ?? ''))).toEqual(
      {'demos-banner-from': 'top', 'demos-banner-goes': 'down', 'demos-banner-room': 'before'}));
  });

  test('should mark nothing in the CSS while nothing is set', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.marksInCss()).toHaveLength(0);
  });

  test('should mark the CSS once the reader chooses a place', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.landsAt('at the bottom right corner');

    await waitFor(async () => expect(await bannerPlacementExhibit.marksInCss()).not.toHaveLength(0));
  });

  test('should mark the CSS once the reader chooses a side', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.choosesSide('left');

    await waitFor(async () => expect(await bannerPlacementExhibit.marksInCss()).not.toHaveLength(0));
  });

  test('should mark the CSS once the reader chooses a direction', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.newOneGoes('below');

    await waitFor(async () => expect(await bannerPlacementExhibit.marksInCss()).not.toHaveLength(0));
  });

  test('should mark the CSS once the reader chooses a time', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.itsRoomOpens('before the slide');

    await waitFor(async () => expect(await bannerPlacementExhibit.marksInCss()).not.toHaveLength(0));
  });

  test('should open a copied link on the time it holds', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerPlacementExhibit.pressedTimings()).toEqual(['with the slide']);
  });

  test('should empty the time when the reader presses the chosen one again', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    await bannerPlacementExhibit.itsRoomOpens('before the slide');

    expect(await bannerPlacementExhibit.pressedTimings()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=top&demos-banner-goes=down$/));
  });

  test('should empty the time when the reader empties where a new banner goes', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    await bannerPlacementExhibit.newOneGoes('below');

    expect(await bannerPlacementExhibit.pressedTimings()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=top$/));
  });

  test('should start with no side chosen for where the banner comes from', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.pressedSides()).toEqual([]);
  });

  test('should say the banner opens in the middle of the window while nothing is set', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.status())
      .toHaveTextContent('The banner opens in the middle of the window, and stays until we press ×.');
  });

  test('should say where each Save adds a banner once a direction is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=left')}/>);

    expect(await bannerPlacementExhibit.status()).toHaveTextContent('The banner opens in the middle of the ' +
      'window, and stays until we press ×. Each Save adds a banner to the left of the ones already up, until all four are.');
  });

  test('should leave out more than one while no direction is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.missingResultLine('More than one:')).not.toBeInTheDocument();
  });

  test('should say how more than one banner works once a direction is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);

    expect(await bannerPlacementExhibit.resultLine('More than one:')).toBeInTheDocument();
  });

  test('should say the banner slides in from the side the reader chose', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.choosesSide('left');

    expect(await bannerPlacementExhibit.status())
      .toHaveTextContent('The banner opens in the middle of the window, sliding in from the left, and stays until we press ×.');
  });

  test('should empty where the banner comes from when the reader presses the chosen side again', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    await bannerPlacementExhibit.choosesSide('bottom');
    expect(await bannerPlacementExhibit.pressedSides()).toEqual(['bottom']);
    await bannerPlacementExhibit.choosesSide('bottom');

    expect(await bannerPlacementExhibit.pressedSides()).toEqual([]);
  });

  test('should open with the side a copied address names', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=right')}/>);

    expect(await bannerPlacementExhibit.pressedSides()).toEqual(['right']);
  });

  test('an exhibit saved with the old name for the banner’s side opens with that side pressed, and reads with the new name', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?banner-from=right')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=right$/));
    expect(await bannerPlacementExhibit.pressedSides()).toEqual(['right']);
  });

  test('should leave out where the banner comes from while nothing is set', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.missingResultLine('Where it comes from:')).not.toBeInTheDocument();
  });

  test('should say where the banner comes from once a side is set', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top')}/>);

    expect(await bannerPlacementExhibit.resultLine('Where it comes from:')).toHaveTextContent('Where it comes from: a ' +
      'closed banner is not drawn at all, so it has no place to slide from. translate gives it one outside the window: ' +
      '100vh is the window’s height and 100vw is its width. @starting-style says where an arriving banner starts, ' +
      'since it has no earlier style to start from.');
  });

  test('should say a banner’s room opens first, then it slides in, once “before the slide” is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerPlacementExhibit.status()).toHaveTextContent(/ Its room opens first, then the banner slides in\.$/);
  });

  test('should say a banner’s room opens while it slides in, once “with the slide” is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerPlacementExhibit.status()).toHaveTextContent(/ Its room opens while the banner slides in\.$/);
  });

  test('should say how a banner’s room waits once “before the slide” is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerPlacementExhibit.resultLine('Its room:')).toHaveTextContent(/ Here an arriving banner waits 0\.3s for its room to open\. For a banner that leaves, the delays swap: the room waits 0\.6s for the slide\.$/);
  });

  test('should say how its room opens, but nothing of its waits, from a link with a time and no side, since nothing slides', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerPlacementExhibit.resultLine('Its room:')).not.toHaveTextContent(/waits/);
  });

  test('should say neither waits once “with the slide” is chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerPlacementExhibit.resultLine('Its room:')).toHaveTextContent(
      / Here neither waits, so the banners already up move while the new one is still on its way\.$/);
  });

  test('should speak to a reader who asks for less motion once a direction and a time are chosen, with no side', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerPlacementExhibit.resultLine('For a reader who asks for less motion:')).toBeInTheDocument();
  });

  test('should say nothing to a reader who asks for less motion from a link with a time and no direction, since nothing moves', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-room=with')}/>);

    await bannerPlacementExhibit.resultLine('Tab order:');

    expect(await bannerPlacementExhibit.missingResultLine('For a reader who asks for less motion:')).not.toBeInTheDocument();
  });

  test('should tell a reader who asks for less motion that the banner opens in place, once a side is set', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-from=top')}/>);

    expect(await bannerPlacementExhibit.resultLine('For a reader who asks for less motion:')).toHaveTextContent(
      'For a reader who asks for less motion: inside @media (prefers-reduced-motion: reduce) we set the durations to ' +
      '0s, and the banner opens in place.');
  });

  test('should give the tab order through the little window', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.resultLine('Tab order:')).toHaveTextContent(
      'Tab order: the little page, Save, then the banner’s × while it is open, then Open. The banner sits after its ' +
      'button in the code.');
  });

  test('should say the banner is compared with nothing, since the top layer is above every stacking context', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.resultLine('Compared with:')).toHaveTextContent(
      'Compared with: nothing. The top layer is above every stacking context on the page.');
  });

  test('should say what a banner is and where we write it', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.paragraphs()).toContain('A banner is a short message that opens over the ' +
      'page and waits for its reader to close it. We write it after the button that raises it.');
  });

  test('should tell the reader what to press in the window’s bar', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.paragraphs()).toContain('The window · press Save and ×');
  });

  test('should say why the banner is a manual popover', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);

    expect(await bannerPlacementExhibit.paragraphs()).toContain('popover="manual" makes a popover that stays open ' +
      'until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A ' +
      'banner has to wait for its reader.');
  });

  test('should add no step for Back to undo when the reader presses the middle while the banner already lands there', async () => {
    render(<TestApp cameFrom={demosAt('z-index')} at={demosAt(popoverFeaturesPath)}/>);
    await bannerPlacementExhibit.landsAt('in the middle');

    await appAddress.back();

    await waitFor(() => expect(appAddress.shown()).toBe(demosAt('z-index')));
  });

  test('should keep the banner up when the reader presses Save again', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}/>);
    await bannerPlacementExhibit.saves();

    await bannerPlacementExhibit.saves();

    expect(await bannerPlacementExhibit.newsUp()).toEqual(['Saved.']);
  });

  test('should leave the sides to choose from waiting for the page’s script', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}>
      <PrerenderedPage><BannerPlacementExhibit/></PrerenderedPage>
    </TestApp>);

    expect(await bannerPlacementExhibit.side('top')).toBeDisabled();
    expect(await bannerPlacementExhibit.side('right')).toBeDisabled();
    expect(await bannerPlacementExhibit.side('bottom')).toBeDisabled();
    expect(await bannerPlacementExhibit.side('left')).toBeDisabled();
  });

  test('should take the side the reader presses once the page’s script runs', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath)}>
      <PrerenderedPage><BannerPlacementExhibit/></PrerenderedPage>
    </TestApp>);
    await pageTakeover.happens();

    await bannerPlacementExhibit.choosesSide('left');

    expect(await bannerPlacementExhibit.pressedSides()).toEqual(['left']);
  });

  test('should add the news in turn at each Save, and no more than four', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=right')}/>);

    for (const _ of [1, 2, 3, 4, 5]) await bannerPlacementExhibit.saves();

    expect(await bannerPlacementExhibit.newsUp()).toEqual(['Saved.', 'Copied.', 'Sent.', 'Synced.']);
  });

  test('should close every banner when the reader empties where a new one goes', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    expect(await bannerPlacementExhibit.newsUp()).toHaveLength(2);

    await bannerPlacementExhibit.newOneGoes('below');

    expect(await bannerPlacementExhibit.newsUp()).toEqual([]);
  });

  test('should show the single banner at the next Save once where a new one goes is emptied', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.newOneGoes('below');

    await bannerPlacementExhibit.saves();

    expect(await bannerPlacementExhibit.newsUp()).toEqual(['Saved.']);
  });

  test('should start the news over when the reader chooses a direction again after emptying it', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.newOneGoes('below');
    await bannerPlacementExhibit.newOneGoes('below');

    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();

    expect(await bannerPlacementExhibit.newsUp()).toEqual(['Saved.', 'Copied.']);
  });

  test('should move the focus to the next banner’s × when one is closed by keyboard', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();

    await bannerPlacementExhibit.dismissesNewsByKeyboard('Saved.');

    expect(await bannerPlacementExhibit.dismissalOf('Copied.')).toHaveFocus();
  });

  test('should move the focus to Save when the last banner open is closed by keyboard', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.dismissesNewsByKeyboard('Saved.');

    await bannerPlacementExhibit.dismissesNewsByKeyboard('Copied.');

    expect(await bannerPlacementExhibit.save()).toHaveFocus();
  });

  test('should move the focus back to the banner before when the last in the list is closed by keyboard', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();

    await bannerPlacementExhibit.dismissesNewsByKeyboard('Copied.');

    expect(await bannerPlacementExhibit.dismissalOf('Saved.')).toHaveFocus();
  });

  test('should move the focus past a closed banner to the next open one', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=down')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.dismissesNews('Copied.');

    await bannerPlacementExhibit.dismissesNewsByKeyboard('Saved.');

    expect(await bannerPlacementExhibit.dismissalOf('Sent.')).toHaveFocus();
  });

  test('should let Tab from Save meet the newest banner first with “above” chosen', async () => {
    render(<TestApp at={demosAt(popoverFeaturesPath, '?demos-banner-goes=up')}/>);
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();
    await bannerPlacementExhibit.saves();

    await bannerPlacementExhibit.tabsOnFromSave();

    expect(await bannerPlacementExhibit.dismissalOf('Sent.')).toHaveFocus();
  });
});
