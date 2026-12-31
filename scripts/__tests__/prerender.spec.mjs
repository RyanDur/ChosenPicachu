import {Paths} from '@navigation';
import {demoTab, Tabs} from '@pages/Demos/tab';
import {practiceAddress} from '@pages/Practice';
import {concerns} from '@pages/Record/concerns';
import {not} from '@ryandur/sand';
import {prerender} from '../../src/entry.server';

describe('the pages drawn into the build', () => {
  // eslint-disable-next-line tests/parameterized-for-drift -- drift: every page in the site's page list
  test.each([
    ...Object.values(Paths).filter(/** @param {string} path */ path => path.startsWith('/') && not(path.includes(':'))),
    ...Object.values(Tabs).map(demoTab.address),
    `${Paths.demos}accordions/a-box-remembers-the-fold/`,
    `${Paths.demos}accordions/the-max-height-guess/`,
    `${Paths.demos}accordions/the-measured-height/`,
    `${Paths.demos}accordions/what-the-platform-gives-now/`,
    `${Paths.demos}accordions/how-a-sliding-fold-moves/`,
    `${Paths.demos}z-index/why-third-is-on-top/`,
    `${Paths.demos}z-index/how-position-places-a-box/`,
    `${Paths.demos}z-index/why-9999-still-loses/`,
    `${Paths.demos}z-index/what-else-forms-a-stacking-context/`,
    `${Paths.demos}z-index/why-the-popover-wins/`,
    `${Paths.demos}z-index/a-modal-with-the-dialog-element/`,
    `${Paths.demos}z-index/why-a-fixed-banner-still-loses/`,
    `${Paths.demos}z-index/lets-build-this-feature/`,
    `${Paths.demos}drag-and-drop/where-it-may-land/`,
    `${Paths.demos}drag-and-drop/the-order-changes/`,
    `${Paths.demos}drag-and-drop/making-room/`,
    `${Paths.demos}drag-and-drop/the-item-left-behind/`,
    `${Paths.demos}drag-and-drop/sliding-the-neighbors/`,
    `${Paths.demos}drag-and-drop/the-same-moves-from-the-keyboard/`,
    `${Paths.demos}tables/the-need-and-its-clues/`,
    `${Paths.demos}tables/the-sketch/`,
    `${Paths.demos}tables/the-slices/`,
    `${Paths.demos}tables/the-still-table/`,
    `${Paths.demos}tables/the-live-table-and-the-store/`,
    `${Paths.demos}charts/open-a-socket/`,
    `${Paths.demos}charts/join-the-past/`,
    `${Paths.demos}charts/group-trades-into-buckets/`,
    `${Paths.demos}charts/the-workspace/`,
    `${Paths.demos}charts/draw-the-chart/`,
    `${Paths.demos}charts/price/`,
    `${Paths.demos}charts/candles/`,
    `${Paths.demos}charts/pressure/`,
    `${Paths.demos}charts/pie/`,
    ...concerns.inOrder.map(practiceAddress.of)
  ])('include %s', address => {
    expect(prerender.pages).toContain(address);
  });
});

describe('a page that sends the reader on to a saved tab', () => {
  test('should be drawn into the build without a warning', async () => {
    const warned = vi.spyOn(console, 'warn');

    await prerender.page(Paths.demos);

    expect(warned).not.toHaveBeenCalled();
    warned.mockRestore();
  });
});

describe('an old chart page, drawn before any script runs', () => {
  test('should draw the pie at the old pie page', async () => {
    const {html} = await prerender.page(`${Paths.demos}charts/pie/`);

    expect(html).toContain('One circle, cut with rotations');
  });
});
