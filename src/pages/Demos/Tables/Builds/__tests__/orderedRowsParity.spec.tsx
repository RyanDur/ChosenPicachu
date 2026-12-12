import {render, screen} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {tradeHistoryKeepsQuiet} from '@__test_support/server';
import {hangUpEveryFeed} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';
import {tableShape, vanillaFrame} from '../../Frame/__test_support';
import {OrderedRowsTable} from '../OrderedRowsTable';
import orderedRowsHtml from '../OrderedRowsTable/Vanilla/ordered-rows-table.html?raw';
import {orderedRowsBoot} from '../OrderedRowsTable/Vanilla/boot';

const theRegion = (): HTMLElement => screen.getByRole('region', {name: 'live aggregations'});

const theReactRegion = async (): Promise<{region: HTMLElement; unmount: () => void}> => {
  tradeHistoryKeepsQuiet();
  const {unmount} = render(<TestApp at="/"><Trading><OrderedRowsTable/></Trading></TestApp>);
  return {region: await screen.findByRole('region', {name: 'live aggregations'}), unmount};
};

describe('the two worlds of part 8 deal the same table', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    hangUpEveryFeed();
  });

  test('should stand the frame markup exactly as the react table renders', async () => {
    const {region, unmount} = await theReactRegion();
    const react = tableShape.read(region);
    unmount();

    vanillaFrame.standAs(orderedRowsHtml, orderedRowsBoot.into);

    expect(tableShape.read(theRegion())).toEqual(react);
  });
});
