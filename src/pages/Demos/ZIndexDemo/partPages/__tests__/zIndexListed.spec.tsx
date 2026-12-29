import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {zIndexPartListings} from '@pages/Demos/ZIndexDemo/partPages';
import {outOfReadingOrder} from '@__test_support/readingOrder';
import {demosAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {explanation} from '@pages/Demos/tutorial/__test_support';
import {pileExhibit} from '@pages/Demos/ZIndexDemo/PileExhibit/__test_support/pileExhibit';
import {zIndexTab} from '@pages/Demos/ZIndexDemo/__test_support';

const titles = ['Why Third is on top', 'How position places a box', 'Why 9999 still loses',
  'What else forms a stacking context', 'Why a fixed banner still loses', 'Why the popover wins',
  'A modal with the dialog element', 'Let’s build this feature'];

describe('the z-index parts list', () => {
  test('should list the eight parts in order, why Third is on top first', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const panel = await partsPanel.find();

    expect(partsPanel.titlesIn(panel)).toEqual(titles);
  });

  test('should file each part under its group’s label, from the order HTML gives to applying it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);
    const panel = await partsPanel.find();
    const under = (label: string): string[] => partsPanel.titlesIn(partsPanel.groupIn(panel, label));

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

    const panel = await partsPanel.list();

    expect(outOfReadingOrder([await zIndexTab.size(), panel, await zIndexTab.opening(), await pileExhibit.find()]))
      .toEqual([]);
  });

  test('should give let’s build this feature its name, with no time beside it', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'Let’s build this feature');

    expect(entry).toHaveTextContent(/^Let’s build this feature/);
    expect(entry).not.toHaveTextContent(/\d+ min/);
  });

  test('should say under why the popover wins what its part is about', async () => {
    render(<TestApp at={demosAt('z-index')}/>);

    const entry = partsPanel.entryOf(await partsPanel.find(), 'Why the popover wins');

    expect(explanation.saying(entry, zIndexPartListings['why-the-popover-wins'].description)).toBeInTheDocument();
  });
});
