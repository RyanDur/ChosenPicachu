import {render, waitFor} from '@testing-library/react';
import {appAddress} from '@__test_support/address';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {bannerAtTheWindowsEdge} from '@pages/Demos/ZIndexDemo/__test_support';

const letsBuild = 'z-index/lets-build-this-feature';

describe('the banner at the window’s edge, in let’s build this feature', () => {
  test('should offer nine places for the banner to land, named as a screen reader hears them', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.places()).toEqual([
      'at the top left corner', 'at the top edge', 'at the top right corner', 'at the left edge', 'in the middle',
      'at the right edge', 'at the bottom left corner', 'at the bottom edge', 'at the bottom right corner'
    ]);
  });

  test('should start with the banner landing in the middle, and name no place under the grid', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['in the middle']);
    expect(await bannerAtTheWindowsEdge.landingName()).toBe('');
  });

  test('should choose the place the reader picks, and name it under the grid', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.landsAt('at the bottom right corner');

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['at the bottom right corner']);
    expect(await bannerAtTheWindowsEdge.landingName()).toBe('at the bottom right corner');
  });

  test('should keep the chosen place in the address', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.landsAt('at the bottom right corner');

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-lands=bottom-right$/));
  });

  test('should open on the place a copied link names', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=top-left')}/>);

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['at the top left corner']);
  });

  test('should send the banner back to the middle when the reader presses the chosen place again', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right')}/>);

    await bannerAtTheWindowsEdge.landsAt('at the bottom right corner');

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['in the middle']);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('should send the banner back to the middle when the reader picks the middle with a corner chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right')}/>);

    await bannerAtTheWindowsEdge.landsAt('in the middle');

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['in the middle']);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('should choose the place the reader presses from the keyboard', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.landsByKeyboardAt('at the top right corner');

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['at the top right corner']);
  });

  test('should keep the middle when the reader presses it while it is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.landsAt('in the middle');

    expect(await bannerAtTheWindowsEdge.pressedPlaces()).toEqual(['in the middle']);
  });

  test('should mark one margin line once the reader chooses a place other than the middle', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.landsAt('at the bottom right corner');

    expect(await bannerAtTheWindowsEdge.markedRules())
      .toEqual(['.lands-bottom-right { margin: auto var(--base-x-2) var(--base-x-2) auto; }']);
  });

  test('should hold an edge’s place by the gap on that edge alone', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=top')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules())
      .toEqual(['.lands-top { margin: var(--base-x-2) auto auto auto; }']);
  });

  test('should write the chosen place’s class on the banner in the HTML, so the CSS’s line matches it', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right')}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines())
      .toContain('<p id="saved" class="saved lands-bottom-right" popover="manual">');
  });

  test('should say the banner opens at the place the reader chose', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right')}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid())
      .toHaveTextContent('The banner opens at the bottom right corner of the window, and stays until we press ×.');
  });

  test('should say where the banner lands and where it comes from together', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=top-left&demos-banner-from=left')}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid()).toHaveTextContent(
      'The banner opens at the top left corner of the window, sliding in from the left, and stays until we press ×.');
  });

  test('should tell where the banner lands once a place other than the middle is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Where it lands:')).toHaveTextContent('Where it lands: we write ' +
      'over the banner’s own margin: auto. A side with the site’s 16px gap, var(--base-x-2), holds the ' +
      'banner near that edge, and a side with auto gives way. The banner needs no anchor, because it belongs to the ' +
      'window and not to its button. On a phone, the site lifts the bottom places above its own bars.');
  });

  test('should not tell where the banner lands while it lands in the middle', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.whatTheBannerDid();

    expect(await bannerAtTheWindowsEdge.missingResultLine('Where it lands:')).not.toBeInTheDocument();
  });

  test('should offer four directions for a new banner to go', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.directions()).toEqual(['below', 'above', 'to the left', 'to the right']);
  });

  test('should start with no direction chosen for a new banner', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.pressedDirections()).toEqual([]);
  });

  test('should choose the direction the reader presses, and keep it in the address', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.aNewBannerGoes('below');

    expect(await bannerAtTheWindowsEdge.pressedDirections()).toEqual(['below']);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-goes=down$/));
  });

  test('should open a copied link on the direction it holds', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=left')}/>);

    expect(await bannerAtTheWindowsEdge.pressedDirections()).toEqual(['to the left']);
  });

  test('should empty the direction when the reader presses the chosen one again', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=up')}/>);

    await bannerAtTheWindowsEdge.aNewBannerGoes('above');

    expect(await bannerAtTheWindowsEdge.pressedDirections()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toBeEmptyDOMElement());
  });

  test('should offer two times for a banner’s room to open', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.timings()).toEqual(['before the slide', 'with the slide']);
  });

  test('should start with no time chosen for a banner’s room to open', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.pressedTimings()).toEqual([]);
  });

  test('should keep the chosen time in the address, and fill the top side and below while they are empty', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.itsRoomOpens('before the slide');

    expect(await bannerAtTheWindowsEdge.pressedTimings()).toEqual(['before the slide']);
    await waitFor(() => expect(Object.fromEntries(new URLSearchParams(appAddress.search().textContent ?? ''))).toEqual(
      {'demos-banner-room': 'before', 'demos-banner-from': 'top', 'demos-banner-goes': 'down'}));
  });

  test('should keep the side and direction already chosen when the reader chooses a time', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=left&demos-banner-goes=right')}/>);

    await bannerAtTheWindowsEdge.itsRoomOpens('with the slide');

    await waitFor(() => expect(Object.fromEntries(new URLSearchParams(appAddress.search().textContent ?? ''))).toEqual(
      {'demos-banner-from': 'left', 'demos-banner-goes': 'right', 'demos-banner-room': 'with'}));
  });

  test('should open a copied link on the time it holds', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerAtTheWindowsEdge.pressedTimings()).toEqual(['with the slide']);
  });

  test('should empty the time when the reader presses the chosen one again', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    await bannerAtTheWindowsEdge.itsRoomOpens('before the slide');

    expect(await bannerAtTheWindowsEdge.pressedTimings()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=top&demos-banner-goes=down$/));
  });

  test('should empty the time when the reader empties where a new banner goes', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    await bannerAtTheWindowsEdge.aNewBannerGoes('below');

    expect(await bannerAtTheWindowsEdge.pressedTimings()).toEqual([]);
    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=top$/));
  });

  test('should start with no side chosen for where the banner comes from', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual([]);
  });

  test('should show the browser’s own rule and the banner’s margin while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.cssLines()).toEqual([
      '/* the browser’s own rule */', '[popover] {', 'position: fixed;', 'inset: 0;', 'width: fit-content;',
      'height: fit-content;', 'margin: auto;', '}', '.saved {', 'margin: auto;', '}'
    ]);
  });

  test('should say the banner opens in the middle of the window while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid())
      .toHaveTextContent('The banner opens in the middle of the window, and stays until we press ×.');
  });

  test('should mark the slide’s rules once the reader sets where the banner comes from', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('top');

    expect(await bannerAtTheWindowsEdge.markedRules()).toEqual(expect.arrayContaining([
      'translate: var(--away);', '@starting-style {', '.from-top { --away: 0 -100vh; }'
    ]));
  });

  test('should say where each Save adds a banner once a direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=left')}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid()).toHaveTextContent('The banner opens in the middle of the ' +
      'window, and stays until we press ×. Each Save adds a banner to the left of the ones already up, until all four are.');
  });

  test('should leave out more than one while no direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.missingResultLine('More than one:')).not.toBeInTheDocument();
  });

  test('should say how more than one banner works once a direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=down')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('More than one:')).toHaveTextContent('More than one: the popover ' +
      'becomes a panel, and each banner is an item in its list. Save’s popovertarget shows the panel, and script ' +
      'opens an item. When we press ×, script gives that item the class closed and makes it inert, so Tab skips its × while ' +
      'it slides away. The style sheet hides it with display: none, and ' +
      'allow-discrete makes that wait until any slide has ended. Once no item is open, :has() hides the empty panel as ' +
      'well, so a screen reader meets no empty list.');
  });

  test('should say the banner slides in from the side the reader chose', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('left');

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid())
      .toHaveTextContent('The banner opens in the middle of the window, sliding in from the left, and stays until we press ×.');
  });

  test('should write the chosen side’s classes on the banner in the HTML, so the CSS’s rules match it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('top');

    expect(await bannerAtTheWindowsEdge.htmlLines()).toContain('<p id="saved" class="saved slides from-top" popover="manual">');
  });

  test('should write only the banner’s own class in the HTML while nothing is set, so the margin rule matches it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines()).toContain('<p id="saved" class="saved" popover="manual">');
  });

  test('should name the banner’s × in the HTML, as the window’s × is named', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines())
      .toContain('<button popovertarget="saved" popovertargetaction="hide" aria-label="dismiss Saved.">');
  });

  test('should mark only the banner’s opening tag in the HTML once a side is set, since that is all the side adds', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('top');

    expect(await bannerAtTheWindowsEdge.markedHtml()).toEqual(['<p id="saved" class="saved slides from-top" popover="manual">']);
  });

  test('should write the banners as a list in the HTML once a direction is chosen, and mark Save and the list', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=down')}/>);

    expect(await bannerAtTheWindowsEdge.markedHtml()).toEqual([
      '<button popovertarget="banners" popovertargetaction="show">', 'Save', '</button>',
      '<ul id="banners" class="saved goes-down" popover="manual">', '<li class="banner-item">',
      '<p>Saved. <button aria-label="dismiss Saved.">×</button></p>', '</li>', '<li class="banner-item">…</li>',
      '<li class="banner-item closed" inert>…</li>', '</ul>'
    ]);
  });

  test('should write the later banners first in the HTML when a new banner goes above, as the eye reads them', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=up')}/>);

    expect(await bannerAtTheWindowsEdge.markedHtml()).toEqual([
      '<button popovertarget="banners" popovertargetaction="show">', 'Save', '</button>',
      '<ul id="banners" class="saved goes-up" popover="manual">', '<li class="banner-item">…</li>',
      '<li class="banner-item closed" inert>…</li>',
      '<li class="banner-item">', '<p>Saved. <button aria-label="dismiss Saved.">×</button></p>', '</li>', '</ul>'
    ]);
  });

  test('should point Save at the list in the HTML once a direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=down')}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines()).toContain('<button popovertarget="banners" popovertargetaction="show">');
  });

  test('should write the chosen side’s classes on the list and its items in the HTML, so the CSS’s rules match them', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=left')}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines()).toEqual(expect.arrayContaining([
      '<ul id="banners" class="saved from-top goes-left" popover="manual">', '<li class="banner-item sliding-item">'
    ]));
  });

  test('should mark the list’s rules in the CSS once a direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=up')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toEqual([
      '.saved:popover-open {', 'display: flex;', '}', '.goes-down, .goes-up {', 'flex-direction: column;', 'flex-wrap: wrap;',
      'max-block-size: calc(100% - var(--foot-reach) - 2 * var(--base-x-2));', '}', ':where(.goes-down, .goes-up, .goes-right, .goes-left) {',
      'align-items: center;', 'gap: var(--base);', 'overflow: visible;', 'pointer-events: none;', '}', '.banner-item {', 'pointer-events: auto;', '}',
      '.banner-item.closed {', 'display: none;', '}',
      ':where(.goes-down, .goes-up, .goes-right, .goes-left):not(:has(> .banner-item:not(.closed))) {', 'display: none;',
      'transition: display 0.9s allow-discrete;', '}'
    ]);
  });

  test('should mark the inward wrap in the CSS once a column lands on the right', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-lands=bottom-right&demos-banner-goes=down')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toEqual(expect.arrayContaining([
      ':is(.lands-right, .lands-top-right, .lands-bottom-right):is(.goes-down, .goes-up) {', 'flex-wrap: wrap-reverse;'
    ]));
  });

  test('should mark the row rule, which wraps, in the CSS once a sideways direction is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=left')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toContain(
      '.goes-right, .goes-left { flex-direction: row; flex-wrap: wrap; }');
  });

  test('should mark each item’s slide in the CSS once a side and a direction are chosen, in place of the banner’s', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=up')}/>);

    const marked = await bannerAtTheWindowsEdge.markedRules();

    expect(marked).toEqual(expect.arrayContaining([
      '.sliding-item {', 'display 0.6s allow-discrete;', '&.closed {', '.from-top { --away: 0 -100vh; }'
    ]));
    expect(marked).not.toContain('.slides {');
  });

  test('should write the chosen time’s class on the list in the HTML, so the room’s rules match it', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.markedHtml()).toContain(
      '<ul id="banners" class="saved from-top goes-down room-before" popover="manual">');
  });

  test('should mark the room’s track and the waits for its room in the CSS once “before the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toEqual(expect.arrayContaining([
      ':where(.room-before, .room-with) .banner-item {', '.room-before .sliding-item {'
    ]));
  });

  test('should mark the room’s sideways track in the CSS once a new banner goes to the right', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=right&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toContain(
      ':where(.room-before, .room-with):is(.goes-right, .goes-left) .banner-item {');
  });

  test('should mark the room’s track and one shared time in the CSS once “with the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerAtTheWindowsEdge.markedRules()).toEqual(expect.arrayContaining([
      ':where(.room-before, .room-with) .banner-item {', '.room-with .sliding-item {'
    ]));
  });

  test('should mark nothing in the HTML while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.markedHtml()).toEqual([]);
  });

  test('should empty where the banner comes from when the reader presses the chosen side again', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('bottom');
    await bannerAtTheWindowsEdge.comesFromThe('bottom');

    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual([]);
  });

  test('should take the slide’s lines out of the CSS when the reader empties where the banner comes from', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('bottom');
    await bannerAtTheWindowsEdge.comesFromThe('bottom');

    expect(await bannerAtTheWindowsEdge.cssLines()).toEqual([
      '/* the browser’s own rule */', '[popover] {', 'position: fixed;', 'inset: 0;', 'width: fit-content;',
      'height: fit-content;', 'margin: auto;', '}', '.saved {', 'margin: auto;', '}'
    ]);
  });

  test('should open with the side a copied address names', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=right')}/>);

    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual(['right']);
  });

  test('an exhibit saved with the old name for the banner’s side opens with that side pressed, and reads with the new name', async () => {
    render(<TestApp at={demosAt(letsBuild, '?banner-from=right')}/>);

    await waitFor(() => expect(appAddress.search()).toHaveTextContent(/^\?demos-banner-from=right$/));
    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual(['right']);
  });

  test('should leave out where the banner comes from while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.missingResultLine('Where it comes from:')).not.toBeInTheDocument();
  });

  test('should say where the banner comes from once a side is set', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Where it comes from:')).toHaveTextContent('Where it comes from: a ' +
      'closed banner is not drawn at all, so it has no place to slide from. translate gives it one outside the window: ' +
      '100vh is the window’s height and 100vw is its width. @starting-style says where an arriving banner starts, ' +
      'since it has no earlier style to start from.');
  });

  test('should say a banner’s room opens first, then it slides in, once “before the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid()).toHaveTextContent(/ Its room opens first, then the banner slides in\.$/);
  });

  test('should say a banner’s room opens while it slides in, once “with the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid()).toHaveTextContent(/ Its room opens while the banner slides in\.$/);
  });

  test('should say how a banner’s room waits once “before the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Its room:')).toHaveTextContent('Its room: each item is a grid with ' +
      'one track, and the track is the room the banner takes: 1fr is open and 0fr is closed. The track and the translate ' +
      'are two properties in one transition, so each can have its own delay. Here an arriving banner waits 0.3s for its ' +
      'room to open. For a banner that leaves, the delays swap: the room waits 0.6s for the slide.');
  });

  test('should say nothing of its room’s waits from a link with a time and no side, since nothing slides', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=down&demos-banner-room=before')}/>);

    await bannerAtTheWindowsEdge.resultLine('More than one:');

    expect(await bannerAtTheWindowsEdge.missingResultLine('Its room:')).not.toBeInTheDocument();
  });

  test('should say neither waits once “with the slide” is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Its room:')).toHaveTextContent(
      / Here neither waits, so the banners already up move while the new one is still on its way\.$/);
  });

  test('should tell a reader who asks for less motion that the room’s delays go to 0s too, once a time is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top&demos-banner-goes=down&demos-banner-room=before')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('For a reader who asks for less motion:')).toHaveTextContent(
      'For a reader who asks for less motion: inside @media (prefers-reduced-motion: reduce) we set the durations and ' +
      'the delays to 0s, and the banner opens in place.');
  });

  test('should tell a reader who asks for less motion that the banner opens in place, once a room is chosen', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-goes=down&demos-banner-room=with')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('For a reader who asks for less motion:')).toBeInTheDocument();
  });

  test('should tell a reader who asks for less motion that the banner opens in place, once a side is set', async () => {
    render(<TestApp at={demosAt(letsBuild, '?demos-banner-from=top')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('For a reader who asks for less motion:')).toHaveTextContent(
      'For a reader who asks for less motion: inside @media (prefers-reduced-motion: reduce) we set the durations to ' +
      '0s, and the banner opens in place.');
  });

  test('should give the tab order through the little window', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Tab order:')).toHaveTextContent(
      'Tab order: the little page, Save, then the banner’s × while it is open, then Open. The banner sits after its ' +
      'button in the code.');
  });

  test('should say the banner is compared with nothing, since the top layer is above every stacking context', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('Compared with:')).toHaveTextContent(
      'Compared with: nothing. The top layer is above every stacking context on the page.');
  });

  test('should say what a banner is and where we write it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.paragraphs()).toContain('A banner is a short message that opens over the ' +
      'page and waits for its reader to close it. We write it after the button that raises it.');
  });

  test('should tell the reader what to press in the window’s bar', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.paragraphs()).toContain('The window · press Save and ×');
  });

  test('should say why the banner is a manual popover', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.paragraphs()).toContain('popover="manual" makes a popover that stays open ' +
      'until we close it. A plain popover closes when we click outside it or press Escape, which suits a menu. A ' +
      'banner has to wait for its reader.');
  });
});
