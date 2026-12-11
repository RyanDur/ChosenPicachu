import {render, screen} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {hangUpEveryFeed} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';
import {tableShape, vanillaFrame} from '../../Frame/__test_support';
import {ArrangedColumnsTable} from '../ArrangedColumnsTable';
import arrangedColumnsHtml from '../ArrangedColumnsTable/Vanilla/arranged-columns-table.html?raw';
import {arrangedColumnsBoot} from '../ArrangedColumnsTable/Vanilla/boot';

const theRegion = (): HTMLElement => screen.getByRole('region', {name: 'live aggregations'});

const theReactRegion = async (): Promise<{region: HTMLElement; unmount: () => void}> => {
  tradeHistoryKeepsQuiet();
  const {unmount} = render(<TestApp at="/"><Trading><ArrangedColumnsTable/></Trading></TestApp>);
  return {region: await screen.findByRole('region', {name: 'live aggregations'}), unmount};
};

describe('the two worlds of part 6 deal the same table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should stand the frame markup exactly as the react table renders', async () => {
    const {region, unmount} = await theReactRegion();
    const react = tableShape.read(region);
    unmount();

    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect(tableShape.read(theRegion())).toEqual(react);
  });

  test('should dress the table’s section the same way in both worlds, but for the exhibit-part the frame wears in '
    + 'place of the exhibit’s padding', async () => {
    const {region, unmount} = await theReactRegion();
    const react = [...region.classList].sort();
    unmount();

    vanillaFrame.standAs(arrangedColumnsHtml, arrangedColumnsBoot.into);

    expect([...theRegion().classList].filter(name => name !== 'exhibit-part').sort()).toEqual(react);
  });
});
