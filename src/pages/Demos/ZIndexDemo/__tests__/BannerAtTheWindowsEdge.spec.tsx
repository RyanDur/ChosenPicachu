import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {demosAt} from '@pages/Demos/__test_support';
import {bannerAtTheWindowsEdge} from '@pages/Demos/ZIndexDemo/__test_support';

const letsBuild = 'z-index/lets-build-this-feature';

describe('the banner at the window’s edge, in let’s build this feature', () => {
  test('should start with no side chosen for where the banner comes from', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual([]);
  });

  test('should show only the browser’s own rule while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.cssLines()).toEqual([
      '/* the browser’s own rule */', '[popover] {', 'position: fixed;', 'inset: 0;', 'width: fit-content;',
      'height: fit-content;', 'margin: auto;', '}'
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

  test('should say the banner slides in from the side the reader chose', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('left');

    expect(await bannerAtTheWindowsEdge.whatTheBannerDid())
      .toHaveTextContent('The banner opens in the middle of the window, sliding in from the left, and stays until we press ×.');
  });

  test('should write the chosen side’s classes on the banner in the HTML, so the CSS’s rules match it', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    await bannerAtTheWindowsEdge.comesFromThe('top');

    expect(await bannerAtTheWindowsEdge.htmlLines()).toContain('<p id="saved" class="slides from-top" role="status" popover="manual">');
  });

  test('should leave the banner without classes in the HTML while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.htmlLines()).toContain('<p id="saved" role="status" popover="manual">');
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
      'height: fit-content;', 'margin: auto;', '}'
    ]);
  });

  test('should open with the side a copied address names', async () => {
    render(<TestApp at={demosAt(letsBuild, '?banner-from=right')}/>);

    expect(await bannerAtTheWindowsEdge.pressedSides()).toEqual(['right']);
  });

  test('should leave out where the banner comes from while nothing is set', async () => {
    render(<TestApp at={demosAt(letsBuild)}/>);

    expect(await bannerAtTheWindowsEdge.missingResultLine('Where it comes from:')).not.toBeInTheDocument();
  });

  test('should tell a reader who asks for less motion that the banner opens in place, once a side is set', async () => {
    render(<TestApp at={demosAt(letsBuild, '?banner-from=top')}/>);

    expect(await bannerAtTheWindowsEdge.resultLine('For a reader who asks for less motion:')).toHaveTextContent(
      'For a reader who asks for less motion: inside @media (prefers-reduced-motion: reduce) we set the durations to ' +
      '0s, and the banner opens in place.');
  });
});
