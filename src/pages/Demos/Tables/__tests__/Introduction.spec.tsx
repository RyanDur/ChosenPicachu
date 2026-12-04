import {render} from '@testing-library/react';
import {TestApp} from '@__test_support/TestApp';
import {Paths} from '@navigation';
import {appAddress} from '@__test_support/address';
import {chartPageAt, demoPage, demosAt} from '@pages/Demos/__test_support';
import {tablesTab} from '@pages/Demos/Tables/__test_support';
import {TablesIntroduction} from '../Introduction';

describe('the tables tab’s introduction', () => {
  test('should say what it assumes from earlier tabs, linking each place it names', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.assumedLinks()).toEqual([
      ['charts tab', `${Paths.demos}charts/`],
      ['Open a socket part', chartPageAt('open-a-socket')],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('takes the reader to the charts’ open a socket part, where Maybe is taught', async () => {
    render(<TestApp at={demosAt('tables')}/>);

    await tablesTab.follow('Open a socket part');

    expect(await appAddress.movedOnFrom(demosAt('tables'))).toBe(chartPageAt('open-a-socket'));
  });

  test('should link each tab it names to that tab', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.linksToTabs()).toEqual([
      ['charts tab', `${Paths.demos}charts/`],
      ['drag sort tab', `${Paths.demos}drag-and-drop/`],
      ['z-index tab', `${Paths.demos}z-index/`],
      ['accordions tab', `${Paths.demos}accordions/`]
    ]);
  });

  test('should link each term and each cite of Why the popover wins to its page', () => {
    render(<TestApp at="/"><TablesIntroduction/></TestApp>);

    expect(demoPage.linksToPage(`${Paths.demos}z-index/why-the-popover-wins/`)).toEqual([
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['events', `${Paths.demos}z-index/why-the-popover-wins/`],
      ['Why the popover wins', `${Paths.demos}z-index/why-the-popover-wins/`]
    ]);
  });
});
