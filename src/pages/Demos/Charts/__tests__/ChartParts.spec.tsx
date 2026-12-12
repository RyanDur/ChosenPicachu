import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt, demoTabs, partsIndex} from '@pages/Demos/__test_support';
import {chartsDesk} from '@pages/Demos/Charts/__test_support';
import {site} from '@pages/__test_support';

const theWorkspacePage = chartPageAt('the-workspace');

describe('a chart part’s page', () => {
  test('should sit under the Demos tabs, with Charts current but not the page', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demoTabs.currentButNotThePage()).toEqual(['Charts']);
  });

  test('should title the page with its tab', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await demoTabs.title('Demos Charts')).toBeInTheDocument();
  });

  test('should mark the part the reader is on as the current page', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    const index = await partsIndex.find();

    expect(partsIndex.currentIn(index)).toHaveAccessibleName('The workspace');
  });

  test('should say on the part’s page how long the parts take together', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await chartsDesk.size()).toHaveTextContent(/about 33 minutes/);
  });

  test('an address naming no part should say there is no room there', async () => {
    render(<TestApp at={chartPageAt('bars')}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
  });
});
