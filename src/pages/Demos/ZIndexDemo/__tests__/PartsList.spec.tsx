import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import names from '@navigation/names.json';
import {outOfReadingOrder} from '@__test_support/reading-order';
import {demosAt, partsIndex} from '@pages/Demos/__test_support';
import {explanation} from '@pages/Demos/Recipe/__test_support';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const titles = ['Why Third is on top', 'How position places a box', 'Why 9999 still loses',
  'What else forms a stacking context', 'Why a fixed banner still loses', 'Why the popover wins',
  'A modal with the dialog element', 'Let’s build this feature'];

describe('the z-index parts list', () => {
  test('should walk the parts in order in the tab’s overview, the dialog element among what the browser gives now', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    expect(await zIndexTab.overview()).toHaveTextContent(
      'The pile is one stacking context. The rest of this tab goes on from there, in the order of its parts. First we ' +
      'place boxes, then put one stacking context inside another, where a menu at z-index 9999 can still open under a ' +
      'card, and see what else forms one. Then we raise a banner the way we did for years, with a bigger number, and ' +
      'watch where that stops working. Then we use what the browser gives now: the top layer, a layer it draws above ' +
      'the whole page, the popover attribute, which puts an element in that layer while it shows, and the dialog ' +
      'element, which showModal() opens in that layer to hold the page until we answer. The last part builds this ' +
      'site’s banner the new way.');
  });

  test('should list the eight parts in order, why Third is on top first', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const index = await partsIndex.find();

    expect(partsIndex.titlesIn(index)).toEqual(titles);
  });

  test('should file each part under its group’s label, from the order HTML gives to applying it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    const index = await partsIndex.find();
    const under = (label: string): string[] => partsIndex.titlesIn(partsIndex.groupIn(index, label));

    expect({
      'The order HTML gives': under('The order HTML gives'),
      'How we used to raise things': under('How we used to raise things'),
      'What the platform gives now': under('What the platform gives now'),
      'Apply it': under('Apply it')
    }).toEqual({
      'The order HTML gives': titles.slice(0, 4),
      'How we used to raise things': ['Why a fixed banner still loses'],
      'What the platform gives now': ['Why the popover wins', 'A modal with the dialog element'],
      'Apply it': ['Let’s build this feature']
    });
  });

  test('should come after the size line, and before the opening and the pile', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const index = await partsIndex.list();

    expect(outOfReadingOrder([await zIndexTab.size(), index, await zIndexTab.opening(), await zIndexTab.pile()]))
      .toEqual([]);
  });

  test('should give let’s build this feature its minutes, as 10 min', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Let’s build this feature');

    expect(explanation.saying(entry, '10 min')).toBeInTheDocument();
  });

  test('should say under why the popover wins what its part is about', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const entry = partsIndex.entryOf(await partsIndex.find(), 'Why the popover wins');

    expect(explanation.saying(entry, names['z-index']['why-the-popover-wins'].description)).toBeInTheDocument();
  });
});
