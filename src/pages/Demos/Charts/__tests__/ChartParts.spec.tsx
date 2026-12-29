import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {chartPageAt} from '@pages/Demos/__test_support';
import {partsPanel} from '@pages/Demos/PartsLayout/PartsPanel/__test_support/partsPanel';
import {demoTabs} from '@pages/Demos/DemoTabs/__test_support/demoTabs';
import {chartDesk} from '../ChartDesk/__test_support/chartDesk';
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

    const panel = await partsPanel.find();

    expect(partsPanel.currentIn(panel)).toHaveAccessibleName('The workspace');
  });

  test('should count the parts on the part’s page alone, with no time', async () => {
    render(<TestApp at={theWorkspacePage}/>);

    expect(await chartDesk.size()).toBeInTheDocument();
  });

  test('an address naming no part should say there is no room there', async () => {
    render(<TestApp at={chartPageAt('bars')}/>);

    expect(await site.roomSays('There is no room at this address.')).toBeVisible();
  });
});
